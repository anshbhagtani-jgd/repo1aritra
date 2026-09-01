import { pathToFileURL } from "node:url";
import path from "node:path";
import { pool } from "./pool.js";

const DATA_PATH = path.resolve(
  process.cwd(),
  "..",
  "project",
  "aritra-data.js"
);

const COHORT_META: Record<
  string,
  { label: string; desc: string; meta: string; exp: string }
> = {
  fresher: {
    label: "New PM — Fresher",
    desc: "No prior PM experience. Full 12-week artifact-by-artifact journey from pre-sales to closure.",
    meta: "12 weeks · 71 artifacts",
    exp: "New to PM",
  },
  mid: {
    label: "New PM — Mid Level (5+ yrs)",
    desc: "Experience elsewhere. Six weeks on Celebal products, process and the artifact set.",
    meta: "6 weeks · 28 activities",
    exp: "5+ years",
  },
  existing: {
    label: "Existing PM at Celebal",
    desc: "Already delivering here. Four weeks validating the full register and closing gaps.",
    meta: "4 weeks · 75 artifacts",
    exp: "1+ years at CT",
  },
  senior: {
    label: "New PM — Senior (10+ yrs)",
    desc: "Ten years or more. Accelerated four-week pass focused on Celebal process and governance.",
    meta: "4 weeks · 75 artifacts",
    exp: "10+ years",
  },
};

// Maps our internal cohort key to the label used inside CERT_COUNTS rows.
const CERT_COUNT_LABEL: Record<string, string> = {
  fresher: "New PM - Fresher",
  mid: "New PM - Mid (<5 yrs)",
  existing: "Existing PMs",
  senior: "New PM - Senior (10+ yrs)",
};

async function main() {
  const mod = await import(pathToFileURL(DATA_PATH).href);
  const { PHASES, ARTIFACTS, COHORTS, CERTS, CERT_COUNTS, GLOSSARY } = mod;

  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    await client.query(
      "TRUNCATE phases, artifacts, cohort_plans, certifications, cert_counts, glossary RESTART IDENTITY CASCADE"
    );

    for (const p of PHASES) {
      await client.query("INSERT INTO phases (n, title) VALUES ($1,$2)", [
        p.n,
        p.title,
      ]);
    }

    for (const a of ARTIFACTS) {
      await client.query(
        `INSERT INTO artifacts (no, phase, name, link, desc_text, status, remark, freq, req)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
        [
          a.no,
          a.phase,
          a.name,
          a.link,
          a.desc,
          a.status,
          a.remark,
          a.freq,
          a.req,
        ]
      );
    }

    for (const key of Object.keys(COHORTS)) {
      const meta = COHORT_META[key];
      const c = COHORTS[key];
      await client.query(
        `INSERT INTO cohort_plans (cohort, label, description, meta, experience, stages, certs)
         VALUES ($1,$2,$3,$4,$5,$6,$7)`,
        [
          key,
          meta?.label ?? key,
          meta?.desc ?? "",
          meta?.meta ?? "",
          meta?.exp ?? "",
          JSON.stringify(c.stages),
          JSON.stringify(c.certs),
        ]
      );
    }

    for (const c of CERTS) {
      await client.query(
        `INSERT INTO certifications
           (no, name, category, body, prereq, format, effort, cost, validity, why, window_text, note, url,
            fresher_level, mid_level, existing_level, senior_level)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17)`,
        [
          c.no,
          c.name,
          c.cat,
          c.body,
          c.pre,
          c.format,
          c.effort,
          c.cost,
          c.validity,
          c.why,
          c.window,
          c.note,
          c.url,
          c.fresher,
          c.mid,
          c.existing,
          c.senior,
        ]
      );
    }

    for (const key of Object.keys(CERT_COUNT_LABEL)) {
      const label = CERT_COUNT_LABEL[key];
      const row = CERT_COUNTS.find((r: any) => r.cohort === label);
      if (row) {
        await client.query(
          `INSERT INTO cert_counts (cohort, mandatory, recommended, optional, na)
           VALUES ($1,$2,$3,$4,$5)`,
          [key, row.mandatory, row.recommended, row.optional, row.na]
        );
      }
    }

    for (const group of GLOSSARY) {
      for (const t of group.terms) {
        await client.query(
          `INSERT INTO glossary (term, full_name, category, technical_def, layman_def, source)
           VALUES ($1,$2,$3,$4,$5,'seed')`,
          [t.t, t.full, group.cat, t.tech, t.lay]
        );
      }
    }

    await client.query("COMMIT");
    console.log(
      `Seeded ${PHASES.length} phases, ${ARTIFACTS.length} artifacts, ${
        Object.keys(COHORTS).length
      } cohort plans, ${CERTS.length} certifications, ${GLOSSARY.reduce(
        (a: number, g: any) => a + g.terms.length,
        0
      )} glossary terms.`
    );
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
    await pool.end();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
