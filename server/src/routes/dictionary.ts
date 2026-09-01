import { Router } from "express";
import { query } from "../db/pool.js";
import { requireAuth } from "../middleware/requireAuth.js";

export const dictionaryRouter = Router();
dictionaryRouter.use(requireAuth);

dictionaryRouter.get("/", async (req, res) => {
  const q = ((req.query.q as string) || "").trim();
  const cat = (req.query.cat as string) || "All";

  const clauses: string[] = [];
  const params: any[] = [];
  if (q) {
    params.push(`%${q.toLowerCase()}%`);
    clauses.push(
      `(lower(term) LIKE $${params.length} OR lower(technical_def) LIKE $${params.length} OR lower(layman_def) LIKE $${params.length} OR lower(full_name) LIKE $${params.length})`
    );
  }
  if (cat !== "All") {
    params.push(cat);
    clauses.push(`category = $${params.length}`);
  }
  const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
  const rows = (
    await query(
      `SELECT id, term, full_name, category, technical_def, layman_def, source
       FROM glossary ${where} ORDER BY category, term`,
      params
    )
  ).rows;

  const categories = (await query("SELECT DISTINCT category FROM glossary ORDER BY category")).rows.map(
    (r) => r.category
  );

  res.json({ terms: rows, categories });
});
