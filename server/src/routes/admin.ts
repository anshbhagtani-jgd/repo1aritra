import { Router } from "express";
import multer from "multer";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { query } from "../db/pool.js";
import { requireAuth, requireRole } from "../middleware/requireAuth.js";
import { extractText } from "../services/parseDocument.js";
import { extractFromDocuments, type ExtractionTarget } from "../services/llm.js";
import { getRefData } from "../services/content.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const UPLOAD_DIR = path.resolve(__dirname, "../../uploads");
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const upload = multer({
  storage: multer.diskStorage({
    destination: UPLOAD_DIR,
    filename: (_req, file, cb) => {
      const safe = file.originalname.replace(/[^a-zA-Z0-9._-]/g, "_");
      cb(null, `${Date.now()}-${safe}`);
    },
  }),
  limits: { fileSize: 25 * 1024 * 1024 },
});

export const adminRouter = Router();
adminRouter.use(requireAuth, requireRole("admin", "manager"));

adminRouter.post("/documents", upload.array("files", 10), async (req, res) => {
  const files = (req.files as Express.Multer.File[]) || [];
  if (!files.length) return res.status(400).json({ error: "No files uploaded." });

  const docs: any[] = [];
  for (const f of files) {
    const buffer = fs.readFileSync(f.path);
    const text = await extractText(buffer, f.originalname, f.mimetype);
    const result = await query(
      `INSERT INTO documents (uploaded_by, filename, mime, size_bytes, storage_path, raw_text, status)
       VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING id, filename, mime, size_bytes, status, uploaded_at`,
      [req.user!.id, f.originalname, f.mimetype, f.size, f.path, text, text ? "parsed" : "failed"]
    );
    docs.push(result.rows[0]);
  }
  res.json({ documents: docs });
});

adminRouter.get("/documents", async (req, res) => {
  const rows = (
    await query(
      "SELECT id, filename, mime, size_bytes, status, uploaded_at FROM documents WHERE uploaded_by=$1 ORDER BY uploaded_at DESC",
      [req.user!.id]
    )
  ).rows;
  res.json({ documents: rows });
});

adminRouter.delete("/documents/:id", async (req, res) => {
  const doc = (await query("SELECT storage_path FROM documents WHERE id=$1 AND uploaded_by=$2", [req.params.id, req.user!.id])).rows[0];
  if (!doc) return res.status(404).json({ error: "Not found." });
  await query("DELETE FROM documents WHERE id=$1", [req.params.id]);
  try {
    fs.unlinkSync(doc.storage_path);
  } catch {
    // already gone, fine
  }
  res.json({ ok: true });
});

const VALID_TARGETS: ExtractionTarget[] = ["library", "toolkit", "dictionary", "assessment"];

adminRouter.post("/extract", async (req, res) => {
  const { documentIds, target } = req.body || {};
  if (!Array.isArray(documentIds) || !documentIds.length) {
    return res.status(400).json({ error: "Select at least one document." });
  }
  if (!VALID_TARGETS.includes(target)) {
    return res.status(400).json({ error: "Invalid target." });
  }
  const docs = (
    await query(
      `SELECT id, filename, raw_text FROM documents WHERE id = ANY($1::int[]) AND uploaded_by=$2`,
      [documentIds, req.user!.id]
    )
  ).rows;
  if (!docs.length) return res.status(404).json({ error: "Documents not found." });

  const result = await extractFromDocuments(
    docs.map((d) => ({ filename: d.filename, text: d.raw_text || "" })),
    target
  );

  const row = (
    await query(
      `INSERT INTO content_extractions (document_ids, target, summary, items, cautions, mode, status, created_by)
       VALUES ($1,$2,$3,$4,$5,$6,'draft',$7) RETURNING id, target, summary, items, cautions, mode, status, created_at`,
      [documentIds, target, result.summary, JSON.stringify(result.items), JSON.stringify(result.cautions), result.mode, req.user!.id]
    )
  ).rows[0];

  res.json({ extraction: row });
});

adminRouter.get("/extractions", async (req, res) => {
  const rows = (
    await query(
      "SELECT id, target, summary, items, cautions, mode, status, created_at FROM content_extractions WHERE created_by=$1 ORDER BY created_at DESC",
      [req.user!.id]
    )
  ).rows;
  res.json({ extractions: rows });
});

adminRouter.post("/publish/:extractionId", async (req, res) => {
  const extraction = (
    await query("SELECT * FROM content_extractions WHERE id=$1 AND created_by=$2", [
      req.params.extractionId,
      req.user!.id,
    ])
  ).rows[0];
  if (!extraction) return res.status(404).json({ error: "Not found." });
  if (extraction.status === "published") return res.status(409).json({ error: "Already published." });

  const { selectedIndexes } = req.body || {};
  const items: any[] = extraction.items;
  const chosen = Array.isArray(selectedIndexes) && selectedIndexes.length
    ? selectedIndexes.map((i: number) => items[i]).filter(Boolean)
    : items;

  const published: any[] = [];
  for (const item of chosen) {
    if (extraction.target === "dictionary" && item.body?.term) {
      const g = (
        await query(
          `INSERT INTO glossary (term, full_name, category, technical_def, layman_def, source)
           VALUES ($1,$2,'From Content Studio',$3,$4,'content-studio') RETURNING id`,
          [item.body.term, item.body.term, item.body.technicalDef || "", item.body.laymanDef || ""]
        )
      ).rows[0];
      published.push({ target: "dictionary", refId: g.id });
    }
    const row = (
      await query(
        `INSERT INTO published_content (extraction_id, target, title, body, published_by)
         VALUES ($1,$2,$3,$4,$5) RETURNING id, target, title, published_at`,
        [extraction.id, extraction.target, item.name, JSON.stringify(item), req.user!.id]
      )
    ).rows[0];
    published.push(row);
  }

  await query("UPDATE content_extractions SET status='published' WHERE id=$1", [extraction.id]);

  res.json({ published });
});

adminRouter.get("/published", async (req, res) => {
  const rows = (
    await query(
      "SELECT id, target, title, published_at FROM published_content WHERE published_by=$1 ORDER BY published_at DESC",
      [req.user!.id]
    )
  ).rows;
  res.json({ published: rows });
});

adminRouter.get("/stats", async (_req, res) => {
  const ref = await getRefData();
  const certCount = (await query("SELECT count(*)::int as c FROM certifications")).rows[0].c;
  const liveCount = ref.artifacts.filter((a) => a.link && a.link !== "[ADD LINK]").length;
  const mandatory = ref.artifacts.filter((a) => a.req === "Mandatory").length;
  res.json({
    artifactsTotal: ref.artifacts.length,
    liveCount,
    mandatory,
    optional: ref.artifacts.length - mandatory,
    certifications: certCount,
  });
});

adminRouter.get("/register", async (_req, res) => {
  const ref = await getRefData();
  res.json({ phases: ref.phases, artifacts: ref.artifacts });
});
