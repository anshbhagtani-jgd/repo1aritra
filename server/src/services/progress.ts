import { query } from "../db/pool.js";
import {
  applyDiagnosticPlan,
  buildWeeks,
  getRefData,
  type ModuleProgress,
  type Week,
} from "./content.js";

export async function getModuleProgress(userId: number): Promise<ModuleProgress> {
  const r = await query(
    "SELECT module_id, status, pct FROM module_progress WHERE user_id = $1",
    [userId]
  );
  const map: ModuleProgress = {};
  for (const row of r.rows) {
    map[row.module_id] = { status: row.status, pct: row.pct };
  }
  return map;
}

export async function getDiagnostic(userId: number) {
  const r = await query(
    "SELECT answers, scores, taken_at FROM diagnostic_results WHERE user_id = $1",
    [userId]
  );
  return r.rows[0] || null;
}

export async function getLearnerWeeks(
  userId: number,
  cohort: string
): Promise<{ raw: Week[]; planned: Week[]; scores: Record<string, number> | null }> {
  const ref = await getRefData();
  const progress = await getModuleProgress(userId);
  const raw = buildWeeks(cohort, ref, progress);
  const diag = await getDiagnostic(userId);
  const scores = diag ? diag.scores : null;
  const planned = applyDiagnosticPlan(raw, scores);
  return { raw, planned, scores };
}

export async function setModuleStatus(
  userId: number,
  moduleId: string,
  status: "todo" | "done" | "skipped",
  pct: number
) {
  await query(
    `INSERT INTO module_progress (user_id, module_id, status, pct, updated_at)
     VALUES ($1,$2,$3,$4, now())
     ON CONFLICT (user_id, module_id) DO UPDATE SET status = $3, pct = $4, updated_at = now()`,
    [userId, moduleId, status, pct]
  );
}
