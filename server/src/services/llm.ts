import Anthropic from "@anthropic-ai/sdk";
import { KB, RECIPES } from "./content.js";
import { query } from "../db/pool.js";

const API_KEY = process.env.ANTHROPIC_API_KEY?.trim();
const MODEL = process.env.ANTHROPIC_MODEL || "claude-sonnet-5";

export function isLLMEnabled() {
  return Boolean(API_KEY);
}

let client: Anthropic | null = null;
function getClient() {
  if (!client) client = new Anthropic({ apiKey: API_KEY });
  return client;
}

const NO_SOURCE_REPLY =
  "I do not have an approved source for that yet. I answer from the Celebal PM artifact register, the four cohort plans, the certification framework and the data dictionary loaded into Aritra. Try asking about an artifact, a phase, or a term such as SOW, RAID or NFR.";

function heuristicMatch(question: string): { text: string; sources: string[] } {
  const low = question.toLowerCase();
  const hit =
    KB.find((e) => e.k.filter((k) => low.includes(k)).length >= 2) ||
    KB.find((e) => e.k.some((k) => low.includes(k)));
  if (hit) return { text: hit.a, sources: hit.s };
  return { text: NO_SOURCE_REPLY, sources: ["No approved source matched"] };
}

async function groundingContext(question: string) {
  const low = question.toLowerCase();
  const words = low.split(/[^a-z0-9]+/).filter((w) => w.length > 2);

  const kbHits = KB.filter((e) => e.k.some((k) => low.includes(k))).slice(0, 3);

  const glossaryHits = words.length
    ? (
        await query(
          `SELECT term, full_name, category, technical_def, layman_def
           FROM glossary
           WHERE lower(term) = ANY($1::text[]) OR lower(term) LIKE ANY($2::text[])
           LIMIT 5`,
          [words, words.map((w) => `%${w}%`)]
        )
      ).rows
    : [];

  const artifactHits = words.length
    ? (
        await query(
          `SELECT no, name, phase, req, freq, desc_text, remark, status
           FROM artifacts
           WHERE ${words.map((_, i) => `lower(name) LIKE $${i + 1}`).join(" OR ")}
           LIMIT 5`,
          words.map((w) => `%${w}%`)
        )
      ).rows
    : [];

  const blocks: string[] = [];
  const sources: string[] = [];

  for (const h of kbHits) {
    blocks.push(`Q&A note:\n${h.a}`);
    sources.push(...h.s);
  }
  for (const g of glossaryHits) {
    blocks.push(
      `Glossary term "${g.term}" (${g.full_name || ""}, ${g.category}):\nTechnical: ${g.technical_def}\nPlain language: ${g.layman_def}`
    );
    sources.push(`Data Dictionary — ${g.term}`);
  }
  for (const a of artifactHits) {
    blocks.push(
      `Register #${a.no} ${a.name} (Phase ${a.phase}, ${a.req}, frequency: ${a.freq || "as required"}):\n${a.desc_text}\nPMO remark: ${a.remark || "none"}\nPublication status: ${a.status}`
    );
    sources.push(`Register #${a.no} — ${a.name}`);
  }

  return { context: blocks.join("\n\n---\n\n"), sources: Array.from(new Set(sources)) };
}

export async function chatWithAritra(
  message: string
): Promise<{ text: string; sources: string[]; mode: "ai" | "heuristic" }> {
  if (!isLLMEnabled()) {
    const r = heuristicMatch(message);
    return { ...r, mode: "heuristic" };
  }

  try {
    const { context, sources } = await groundingContext(message);
    const system = `You are ARITRA, the internal PM-enablement assistant for Celebal Technologies' project managers. Answer ONLY using the "Approved context" block below — it is drawn from the Celebal PM artifact register (75 templates across 11 phases), the cohort enablement plans, the certification framework and the data dictionary. Be concise, practical and specific, in the voice of an experienced PMO lead. Do not use general knowledge about project management beyond what is grounded in the context. If the context has nothing relevant to the question, say plainly: "${NO_SOURCE_REPLY}" and nothing else.

Approved context:
${context || "(no matching entries found)"}`;

    const resp = await getClient().messages.create({
      model: MODEL,
      max_tokens: 700,
      system,
      messages: [{ role: "user", content: message }],
    });
    const text = resp.content
      .filter((b): b is Anthropic.TextBlock => b.type === "text")
      .map((b) => b.text)
      .join("\n")
      .trim();

    if (!context || text.includes("I do not have an approved source")) {
      return { text: text || NO_SOURCE_REPLY, sources: ["No approved source matched"], mode: "ai" };
    }
    return { text, sources, mode: "ai" };
  } catch (err) {
    console.error("LLM chat failed, falling back to heuristic:", err);
    const r = heuristicMatch(message);
    return { ...r, mode: "heuristic" };
  }
}

export function runRecipe(situation: string) {
  const low = situation.toLowerCase();
  return RECIPES.find((r) => r.k.some((k) => low.includes(k))) || RECIPES[0];
}

export type ExtractionTarget = "library" | "toolkit" | "dictionary" | "assessment";

export type ExtractionItem = {
  name: string;
  meta: string;
  confidence: number;
  body?: {
    section?: string;
    content?: string;
    term?: string;
    technicalDef?: string;
    laymanDef?: string;
    question?: string;
    options?: string[];
    answer?: number;
  };
};

export type ExtractionResult = {
  summary: string;
  items: ExtractionItem[];
  cautions: string[];
  mode: "ai" | "heuristic";
};

function heuristicExtract(
  docs: { filename: string; text: string }[],
  target: ExtractionTarget
): ExtractionResult {
  const cautions = [
    "AI extraction is not configured (no ANTHROPIC_API_KEY) — this is a heuristic, section-based extraction only.",
    "Review every item below before publishing; nothing is visible to learners until you press Publish.",
  ];
  const items: ExtractionItem[] = [];
  for (const doc of docs) {
    const base = doc.filename.replace(/\.[^.]+$/, "");
    const paragraphs = doc.text
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter((p) => p.length > 40)
      .slice(0, target === "assessment" ? 5 : 3);

    if (target === "assessment") {
      paragraphs.forEach((p, i) => {
        items.push({
          name: `${base} — knowledge check ${i + 1}`,
          meta: "Multiple choice · needs SME review",
          confidence: 60,
          body: {
            question: `According to "${base}", which statement is most accurate?`,
            options: [
              p.slice(0, 90) + (p.length > 90 ? "…" : ""),
              "This document does not cover this topic",
              "The opposite is true",
              "Not enough information",
            ],
            answer: 0,
          },
        });
      });
    } else if (target === "dictionary") {
      paragraphs.forEach((p, i) => {
        items.push({
          name: `${base} — term ${i + 1}`,
          meta: "Extracted definition · needs SME review",
          confidence: 55,
          body: {
            term: base + (paragraphs.length > 1 ? ` (${i + 1})` : ""),
            technicalDef: p.slice(0, 240),
            laymanDef: "Plain-language definition pending SME review.",
          },
        });
      });
    } else {
      paragraphs.forEach((p, i) => {
        items.push({
          name: `${base} — section ${i + 1}`,
          meta: target === "toolkit" ? "Template attachment section" : "Learn tab body",
          confidence: 65,
          body: { section: `Section ${i + 1}`, content: p.slice(0, 500) },
        });
      });
    }
  }
  return {
    summary: `Heuristic extraction of ${docs.length} document(s) into ${items.length} candidate item(s). Configure ANTHROPIC_API_KEY for AI-assisted extraction with higher-confidence section matching.`,
    items,
    cautions,
    mode: "heuristic",
  };
}

export async function extractFromDocuments(
  docs: { filename: string; text: string }[],
  target: ExtractionTarget
): Promise<ExtractionResult> {
  if (!isLLMEnabled()) return heuristicExtract(docs, target);

  try {
    const targetInstructions: Record<ExtractionTarget, string> = {
      library:
        'Extract distinct study sections (overview / procedure steps) suitable for a learner-facing "Artifact Library" entry. For each item return {"name": string, "meta": string, "confidence": 0-100, "body": {"section": string, "content": string}}.',
      toolkit:
        'Extract template/attachment-worthy sections suitable for the "PM Toolkit" (downloadable template entries). For each item return {"name": string, "meta": string, "confidence": 0-100, "body": {"section": string, "content": string}}.',
      dictionary:
        'Extract glossary-worthy PM terms with both a technical definition and a plain-language (layman) definition. For each item return {"name": string, "meta": string, "confidence": 0-100, "body": {"term": string, "technicalDef": string, "laymanDef": string}}.',
      assessment:
        'Extract candidate multiple-choice assessment questions (with exactly 4 options and one correct answer index) grounded in the document content. For each item return {"name": string, "meta": string, "confidence": 0-100, "body": {"question": string, "options": [string,string,string,string], "answer": 0-3}}.',
    };

    const docsBlob = docs
      .map((d) => `### Document: ${d.filename}\n${d.text.slice(0, 12000)}`)
      .join("\n\n");

    const system = `You are the content-extraction agent inside ARITRA, Celebal Technologies' PM enablement platform. An Admin/Leadership user uploaded internal Word/Excel documents and wants you to extract structured content for the "${target}" area of the platform.

${targetInstructions[target]}

Also return a top-level "summary" (1-2 sentences) and a "cautions" array of strings flagging anything a human should check before publishing (e.g. low confidence, client-identifying content, missing context).

Respond with ONLY a single JSON object of the shape: {"summary": string, "items": [...], "cautions": [string, ...]}. No markdown fences, no commentary.`;

    const resp = await getClient().messages.create({
      model: MODEL,
      max_tokens: 4000,
      system,
      messages: [{ role: "user", content: docsBlob }],
    });
    const raw = resp.content
      .filter((b): b is Anthropic.TextBlock => b.type === "text")
      .map((b) => b.text)
      .join("\n")
      .trim();

    const jsonStr = raw.replace(/^```json\s*|```\s*$/g, "").trim();
    const parsed = JSON.parse(jsonStr);
    return {
      summary: parsed.summary || "Extraction complete.",
      items: parsed.items || [],
      cautions: parsed.cautions || [],
      mode: "ai",
    };
  } catch (err) {
    console.error("LLM extraction failed, falling back to heuristic:", err);
    const fallback = heuristicExtract(docs, target);
    fallback.cautions.unshift("AI extraction call failed — showing heuristic extraction instead.");
    return fallback;
  }
}
