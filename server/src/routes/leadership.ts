import { Router } from "express";
import { query } from "../db/pool.js";
import { requireAuth, requireRole } from "../middleware/requireAuth.js";
import { CAPS, FINAL_Q, getRefData, overallProgress, buildWeeks, applyDiagnosticPlan } from "../services/content.js";
import { getModuleProgress } from "../services/progress.js";

export const leadershipRouter = Router();
leadershipRouter.use(requireAuth, requireRole("manager", "admin"));

type LearnerSummary = {
  id: number;
  name: string;
  email: string;
  cohort: string;
  overallPct: number;
  diagPct: number | null;
  finalPct: number | null;
  lastActivity: Date | null;
  risk: "Complete" | "On track" | "At risk" | "Stalled" | "Not started";
  topGap: string;
};

async function buildLearnerSummaries(): Promise<LearnerSummary[]> {
  const ref = await getRefData();
  const users = (await query("SELECT id, name, email, cohort FROM users WHERE role='learner'")).rows;
  const out: LearnerSummary[] = [];
  for (const u of users) {
    const progress = await getModuleProgress(u.id);
    const raw = buildWeeks(u.cohort || "fresher", ref, progress);
    const diag = (await query("SELECT scores, taken_at FROM diagnostic_results WHERE user_id=$1", [u.id])).rows[0];
    const planned = applyDiagnosticPlan(raw, diag ? diag.scores : null);
    const overall = overallProgress(planned);
    const finalAttempt = (
      await query(
        "SELECT score, total, taken_at FROM final_exam_attempts WHERE user_id=$1 ORDER BY taken_at DESC LIMIT 1",
        [u.id]
      )
    ).rows[0];
    const lastModule = (
      await query("SELECT max(updated_at) as t FROM module_progress WHERE user_id=$1", [u.id])
    ).rows[0]?.t;
    const lastChat = (
      await query("SELECT max(created_at) as t FROM chat_messages WHERE user_id=$1", [u.id])
    ).rows[0]?.t;
    const lastActivity = [lastModule, lastChat].filter(Boolean).sort().pop() || null;

    const diagPct = diag
      ? Math.round(CAPS.reduce((a, c) => a + (diag.scores[c] || 0), 0) / CAPS.length)
      : null;
    const finalPct = finalAttempt ? Math.round((finalAttempt.score / finalAttempt.total) * 100) : null;

    const daysSince = lastActivity
      ? (Date.now() - new Date(lastActivity).getTime()) / 86400000
      : Infinity;
    let risk: LearnerSummary["risk"];
    if (overall.pct >= 100 && overall.total > 0) risk = "Complete";
    else if (!lastActivity) risk = "Not started";
    else if (daysSince > 6) risk = "Stalled";
    else if (daysSince > 3 || overall.pct < 35) risk = "At risk";
    else risk = "On track";

    let topGap = "—";
    if (diag) {
      let worst: (typeof CAPS)[number] = CAPS[0];
      for (const c of CAPS) if ((diag.scores[c] || 100) < (diag.scores[worst] || 100)) worst = c;
      topGap = worst;
    }

    out.push({
      id: u.id,
      name: u.name,
      email: u.email,
      cohort: u.cohort || "fresher",
      overallPct: overall.pct,
      diagPct,
      finalPct,
      lastActivity,
      risk,
      topGap,
    });
  }
  return out;
}

leadershipRouter.get("/overview", async (_req, res) => {
  const summaries = await buildLearnerSummaries();
  const total = summaries.length;
  const active14 = summaries.filter(
    (s) => s.lastActivity && (Date.now() - new Date(s.lastActivity).getTime()) / 86400000 <= 14
  ).length;
  const avgCompletion = total ? Math.round(summaries.reduce((a, s) => a + s.overallPct, 0) / total) : 0;
  const finals = summaries.filter((s) => s.finalPct !== null);
  const avgScore = finals.length
    ? Math.round(finals.reduce((a, s) => a + (s.finalPct || 0), 0) / finals.length)
    : null;
  const atRiskCount = summaries.filter((s) => s.risk === "At risk" || s.risk === "Stalled").length;

  const ref = await getRefData();
  const liveCount = ref.artifacts.filter((a) => a.link && a.link !== "[ADD LINK]").length;

  const personaRows = ["fresher", "mid", "existing", "senior"].map((cohort) => {
    const rows = summaries.filter((s) => s.cohort === cohort);
    const n = rows.length;
    const completion = n ? Math.round(rows.reduce((a, r) => a + r.overallPct, 0) / n) : 0;
    const finalRows = rows.filter((r) => r.finalPct !== null);
    const score = finalRows.length
      ? Math.round(finalRows.reduce((a, r) => a + (r.finalPct || 0), 0) / finalRows.length)
      : 0;
    return { cohort, label: ref.cohortPlans[cohort]?.label || cohort, n, completion, score };
  });

  const diagRows = (await query("SELECT scores FROM diagnostic_results")).rows;
  const gapRows = CAPS.map((name) => {
    const vals = diagRows.map((r) => r.scores[name]).filter((v: any) => typeof v === "number");
    const pct = vals.length ? Math.round(vals.reduce((a: number, v: number) => a + v, 0) / vals.length) : 0;
    return { name, pct, n: vals.length };
  });

  const atRisk = summaries
    .filter((s) => s.risk === "At risk" || s.risk === "Stalled")
    .map((s) => ({
      id: s.id,
      name: s.name,
      cohort: s.cohort,
      risk: s.risk,
      action:
        s.risk === "Stalled"
          ? `Escalate: no activity in ${s.lastActivity ? Math.floor((Date.now() - new Date(s.lastActivity).getTime()) / 86400000) : "many"} days.`
          : `Check in — completion at ${s.overallPct}%, gap in ${s.topGap}.`,
    }));

  res.json({
    kpis: {
      totalLearners: total,
      activePct: total ? Math.round((active14 / total) * 100) : 0,
      active14,
      completionPct: avgCompletion,
      avgScore,
      templatesLive: liveCount,
      templatesTotal: ref.artifacts.length,
      atRiskCount,
    },
    personaRows,
    gapRows,
    atRisk,
  });
});

leadershipRouter.get("/learners", async (_req, res) => {
  const summaries = await buildLearnerSummaries();
  res.json({ learners: summaries });
});

leadershipRouter.get("/learners/:id", async (req, res) => {
  const id = Number(req.params.id);
  const u = (await query("SELECT id, name, email, cohort, reporting_manager FROM users WHERE id=$1 AND role='learner'", [id])).rows[0];
  if (!u) return res.status(404).json({ error: "Not found." });
  const ref = await getRefData();
  const progress = await getModuleProgress(u.id);
  const raw = buildWeeks(u.cohort || "fresher", ref, progress);
  const diag = (await query("SELECT scores FROM diagnostic_results WHERE user_id=$1", [u.id])).rows[0];
  const planned = applyDiagnosticPlan(raw, diag ? diag.scores : null);
  const overall = overallProgress(planned);
  const finalAttempt = (
    await query("SELECT score, total, passed, taken_at FROM final_exam_attempts WHERE user_id=$1 ORDER BY taken_at DESC LIMIT 1", [u.id])
  ).rows[0];

  const weeks = planned.map((w) => {
    const done = w.modules.filter((m) => m.status === "done").length;
    return { n: w.n, title: w.title, pct: w.modules.length ? Math.round((done / w.modules.length) * 100) : 0 };
  });

  res.json({
    user: u,
    cohortMeta: ref.cohortPlans[u.cohort || "fresher"] || null,
    overall,
    diagnostic: diag || null,
    finalExam: finalAttempt || null,
    weeks,
  });
});

leadershipRouter.get("/competency", async (_req, res) => {
  const cohorts = ["fresher", "mid", "existing", "senior"];
  const matrix: Record<string, number[]> = {};
  for (const cap of CAPS) matrix[cap] = [];
  for (const cohort of cohorts) {
    const rows = (
      await query(
        `SELECT dr.scores FROM diagnostic_results dr JOIN users u ON u.id = dr.user_id WHERE u.cohort = $1`,
        [cohort]
      )
    ).rows;
    for (const cap of CAPS) {
      const vals = rows.map((r) => r.scores[cap]).filter((v) => typeof v === "number");
      matrix[cap].push(vals.length ? Math.round(vals.reduce((a, v) => a + v, 0) / vals.length) : 0);
    }
  }
  res.json({ cohorts, caps: CAPS, matrix });
});

leadershipRouter.get("/analytics", async (_req, res) => {
  const attempts = (await query("SELECT answers, score, total FROM final_exam_attempts")).rows;
  const buckets = [
    { label: "<50", lo: 0, hi: 50 },
    { label: "50-59", lo: 50, hi: 60 },
    { label: "60-69", lo: 60, hi: 70 },
    { label: "70-79", lo: 70, hi: 80 },
    { label: "80-89", lo: 80, hi: 90 },
    { label: "90-100", lo: 90, hi: 101 },
  ];
  const distBars = buckets.map((b) => ({
    label: b.label,
    n: attempts.filter((a) => {
      const pct = (a.score / a.total) * 100;
      return pct >= b.lo && pct < b.hi;
    }).length,
  }));

  const missedCounts = FINAL_Q.map((q, i) => {
    const relevant = attempts.length;
    const missed = attempts.filter((a) => a.answers?.[i] !== q.a).length;
    return { q: q.q, cat: q.cat, pct: relevant ? Math.round(((relevant - missed) / relevant) * 100) : 0, relevant };
  })
    .filter((m) => m.relevant > 0)
    .sort((a, b) => a.pct - b.pct)
    .slice(0, 5);

  const cohorts = ["fresher", "mid", "existing", "senior"];
  const deltaCards: any[] = [];
  for (const cohort of cohorts) {
    const diagRows = (
      await query(
        "SELECT dr.scores FROM diagnostic_results dr JOIN users u ON u.id=dr.user_id WHERE u.cohort=$1",
        [cohort]
      )
    ).rows;
    const finalRows = (
      await query(
        "SELECT fe.score, fe.total FROM final_exam_attempts fe JOIN users u ON u.id=fe.user_id WHERE u.cohort=$1",
        [cohort]
      )
    ).rows;
    const diagAvg = diagRows.length
      ? Math.round(
          diagRows.reduce((a, r) => a + CAPS.reduce((x, c) => x + (r.scores[c] || 0), 0) / CAPS.length, 0) /
            diagRows.length
        )
      : null;
    const finalAvg = finalRows.length
      ? Math.round(finalRows.reduce((a, r) => a + (r.score / r.total) * 100, 0) / finalRows.length)
      : null;
    deltaCards.push({ cohort, diagAvg, finalAvg, delta: diagAvg !== null && finalAvg !== null ? finalAvg - diagAvg : null });
  }

  res.json({ distBars, missed: missedCounts, deltaCards, totalAttempts: attempts.length });
});

leadershipRouter.get("/content", async (_req, res) => {
  const ref = await getRefData();
  const cohortKeys = Object.keys(ref.cohortPlans);
  const learners = (await query("SELECT id, cohort FROM users WHERE role='learner'")).rows;

  // module_id -> artNo, built once per cohort (independent of learner count).
  const moduleToArt = new Map<string, number | null>();
  const artStarts = new Map<number, number>();
  for (const cohort of cohortKeys) {
    const weeks = buildWeeks(cohort, ref, {});
    const learnersInCohort = learners.filter((l) => (l.cohort || "fresher") === cohort).length;
    for (const w of weeks) {
      for (const m of w.modules) {
        moduleToArt.set(m.id, m.artNo);
        if (m.artNo && learnersInCohort) {
          artStarts.set(m.artNo, (artStarts.get(m.artNo) || 0) + learnersInCohort);
        }
      }
    }
  }

  const allProgress = (await query("SELECT module_id, status FROM module_progress")).rows;
  const allQuiz = (await query("SELECT module_id, score, total FROM quiz_attempts")).rows;

  const completions = new Map<number, number>();
  for (const row of allProgress) {
    if (row.status !== "done") continue;
    const artNo = moduleToArt.get(row.module_id);
    if (artNo) completions.set(artNo, (completions.get(artNo) || 0) + 1);
  }

  const quizStats = new Map<number, { total: number; count: number }>();
  for (const row of allQuiz) {
    const artNo = moduleToArt.get(row.module_id);
    if (!artNo) continue;
    const s = quizStats.get(artNo) || { total: 0, count: 0 };
    s.total += (row.score / row.total) * 100;
    s.count += 1;
    quizStats.set(artNo, s);
  }

  const rows = ref.artifacts.map((a) => {
    const q = quizStats.get(a.no);
    return {
      no: a.no,
      name: a.name,
      phase: a.phase,
      req: a.req,
      live: Boolean(a.link && a.link !== "[ADD LINK]"),
      starts: artStarts.get(a.no) || 0,
      completions: completions.get(a.no) || 0,
      quizAvg: q ? Math.round(q.total / q.count) : null,
    };
  });

  res.json({ rows, learnerCount: learners.length });
});
