import { Router } from "express";
import { query } from "../db/pool.js";
import { requireAuth, requireRole } from "../middleware/requireAuth.js";
import {
  CAPS,
  DIAG,
  FINAL_Q,
  TARGETS,
  currentWeek,
  estDur,
  firstOpen,
  getRefData,
  overallProgress,
  quizFor,
  scoreDiagnostic,
  weeklyTestsFor,
} from "../services/content.js";
import { runRecipe } from "../services/llm.js";
import { getDiagnostic, getLearnerWeeks, setModuleStatus } from "../services/progress.js";

export const learnerRouter = Router();
learnerRouter.use(requireAuth, requireRole("learner"));

function cohortMetaOf(ref: Awaited<ReturnType<typeof getRefData>>, cohort: string) {
  const p = ref.cohortPlans[cohort];
  return p
    ? { label: p.label, description: p.description, meta: p.meta, experience: p.experience }
    : null;
}

learnerRouter.get("/plan", async (req, res) => {
  const user = req.user!;
  const dbUser = (await query("SELECT cohort FROM users WHERE id = $1", [user.id])).rows[0];
  const cohort = dbUser?.cohort || "fresher";
  const ref = await getRefData();
  const { planned, scores } = await getLearnerWeeks(user.id, cohort);
  const overall = overallProgress(planned);
  const cw = currentWeek(planned);
  const fo = firstOpen(planned);
  res.json({
    cohort,
    cohortMeta: cohortMetaOf(ref, cohort),
    weeks: planned,
    capScores: scores,
    diagnosticTaken: Boolean(scores),
    overall,
    currentWeek: cw,
    firstOpen: fo,
  });
});

learnerRouter.get("/diagnostic/questions", (_req, res) => {
  res.json({ questions: DIAG });
});

learnerRouter.post("/diagnostic", async (req, res) => {
  const { answers } = req.body || {};
  if (!answers || typeof answers !== "object") {
    return res.status(400).json({ error: "Answers required." });
  }
  const scores = scoreDiagnostic(answers);
  await query(
    `INSERT INTO diagnostic_results (user_id, answers, scores, taken_at)
     VALUES ($1,$2,$3, now())
     ON CONFLICT (user_id) DO UPDATE SET answers = $2, scores = $3, taken_at = now()`,
    [req.user!.id, JSON.stringify(answers), JSON.stringify(scores)]
  );
  res.json({ scores, caps: CAPS });
});

learnerRouter.get("/diagnostic", async (req, res) => {
  const d = await getDiagnostic(req.user!.id);
  res.json({ result: d });
});

learnerRouter.get("/module/:id", async (req, res) => {
  const user = req.user!;
  const dbUser = (await query("SELECT cohort FROM users WHERE id = $1", [user.id])).rows[0];
  const cohort = dbUser?.cohort || "fresher";
  const ref = await getRefData();
  const { planned } = await getLearnerWeeks(user.id, cohort);

  let week = null as any;
  let mod = null as any;
  for (const w of planned) {
    const m = w.modules.find((mm) => mm.id === req.params.id);
    if (m) {
      week = w;
      mod = m;
      break;
    }
  }
  if (!mod) {
    week = currentWeek(planned);
    mod = firstOpen(planned);
  }
  const art = mod.artNo ? ref.artifacts.find((a) => a.no === mod.artNo) : null;
  const hasLink = Boolean(mod.link && mod.link !== "[ADD LINK]");
  const quiz = quizFor(art || null, week);

  const attempt = (
    await query(
      "SELECT answers, score, total, taken_at FROM quiz_attempts WHERE user_id=$1 AND module_id=$2 ORDER BY taken_at DESC LIMIT 1",
      [user.id, mod.id]
    )
  ).rows[0];

  res.json({ week, module: mod, artifact: art, hasLink, quiz, lastAttempt: attempt || null });
});

learnerRouter.post("/module/:id/complete", async (req, res) => {
  await setModuleStatus(req.user!.id, req.params.id, "done", 100);
  res.json({ ok: true });
});

learnerRouter.post("/module/:id/quiz", async (req, res) => {
  const { answers } = req.body || {};
  const user = req.user!;
  const dbUser = (await query("SELECT cohort FROM users WHERE id = $1", [user.id])).rows[0];
  const cohort = dbUser?.cohort || "fresher";
  const ref = await getRefData();
  const { planned } = await getLearnerWeeks(user.id, cohort);
  let week = null as any;
  let mod = null as any;
  for (const w of planned) {
    const m = w.modules.find((mm) => mm.id === req.params.id);
    if (m) {
      week = w;
      mod = m;
      break;
    }
  }
  if (!mod) return res.status(404).json({ error: "Module not found." });
  const art = mod.artNo ? ref.artifacts.find((a) => a.no === mod.artNo) : null;
  const quiz = quizFor(art || null, week);
  const score = quiz.filter((q, i) => answers?.[i] === q.a).length;
  await query(
    "INSERT INTO quiz_attempts (user_id, module_id, answers, score, total) VALUES ($1,$2,$3,$4,$5)",
    [user.id, mod.id, JSON.stringify(answers || {}), score, quiz.length]
  );
  res.json({ score, total: quiz.length, quiz });
});

learnerRouter.get("/library", async (req, res) => {
  const user = req.user!;
  const dbUser = (await query("SELECT cohort FROM users WHERE id = $1", [user.id])).rows[0];
  const cohort = dbUser?.cohort || "fresher";
  const ref = await getRefData();
  const { planned } = await getLearnerWeeks(user.id, cohort);
  const phaseFilter = (req.query.phase as string) || "All";

  const items = ref.artifacts
    .filter((a) => phaseFilter === "All" || String(a.phase) === phaseFilter)
    .map((a) => {
      let found: any = null;
      for (const w of planned) {
        const m = w.modules.find((mm) => mm.title === a.name);
        if (m) {
          found = m;
          break;
        }
      }
      return {
        phase: a.phase,
        title: a.name,
        dur: estDur(a),
        diff: a.req,
        status: found ? found.status : "not-in-plan",
        moduleId: found ? found.id : null,
        artNo: a.no,
      };
    });
  res.json({ phases: ref.phases, items });
});

learnerRouter.get("/toolkit", async (req, res) => {
  const ref = await getRefData();
  const phaseFilter = (req.query.phase as string) || "All";
  const items = ref.artifacts
    .filter((a) => phaseFilter === "All" || String(a.phase) === phaseFilter)
    .map((a) => ({
      no: a.no,
      phase: a.phase,
      phaseTitle: ref.phases.find((p) => p.n === a.phase)?.title || "",
      name: a.name,
      desc: a.desc,
      req: a.req,
      freq: a.freq,
      remark: a.remark,
      status: a.status,
      live: Boolean(a.link && a.link !== "[ADD LINK]"),
    }));
  res.json({ phases: ref.phases, items });
});

learnerRouter.get("/toolkit/artifact/:no", async (req, res) => {
  const ref = await getRefData();
  const a = ref.artifacts.find((x) => x.no === Number(req.params.no));
  if (!a) return res.status(404).json({ error: "Not found." });
  res.json({ artifact: a, phase: ref.phases.find((p) => p.n === a.phase) || null });
});

learnerRouter.post("/toolkit/recipe", (req, res) => {
  const { situation } = req.body || {};
  if (!situation || !String(situation).trim()) return res.status(400).json({ error: "Describe your situation." });
  res.json({ recipe: runRecipe(String(situation)) });
});

learnerRouter.get("/certifications", async (req, res) => {
  const cohort = (req.query.cohort as string) || "fresher";
  const ref = await getRefData();
  const certs = (
    await query(
      `SELECT no, name, category, body, prereq, format, effort, cost, validity, why, window_text, note, url,
              fresher_level, mid_level, existing_level, senior_level
       FROM certifications ORDER BY no`
    )
  ).rows;
  const counts = (await query("SELECT * FROM cert_counts WHERE cohort=$1", [cohort])).rows[0] || {
    mandatory: 0,
    recommended: 0,
    optional: 0,
    na: 0,
  };
  const levelCol: Record<string, string> = {
    fresher: "fresher_level",
    mid: "mid_level",
    existing: "existing_level",
    senior: "senior_level",
  };
  const rows = certs.map((c) => ({ ...c, level: c[levelCol[cohort]] || "Not Applicable" }));
  res.json({ track: ref.cohortPlans[cohort]?.certs || null, counts, certifications: rows });
});

learnerRouter.get("/assessments", async (req, res) => {
  const user = req.user!;
  const dbUser = (await query("SELECT cohort FROM users WHERE id = $1", [user.id])).rows[0];
  const cohort = dbUser?.cohort || "fresher";
  const { planned, scores } = await getLearnerWeeks(user.id, cohort);

  const quickChecks = (
    await query("SELECT score, total FROM quiz_attempts WHERE user_id=$1", [user.id])
  ).rows;
  const quickAvg = quickChecks.length
    ? Math.round((quickChecks.reduce((a, r) => a + r.score / r.total, 0) / quickChecks.length) * 100)
    : null;

  const finalAttempt = (
    await query(
      "SELECT score, total, passed, taken_at FROM final_exam_attempts WHERE user_id=$1 ORDER BY taken_at DESC LIMIT 1",
      [user.id]
    )
  ).rows[0];

  const weeklyBase = weeklyTestsFor(planned);
  const weeklyAttempts = (
    await query("SELECT DISTINCT ON (week_id) week_id, score, total, taken_at FROM weekly_test_attempts WHERE user_id=$1 ORDER BY week_id, taken_at DESC", [user.id])
  ).rows;
  const weekly = weeklyBase.map((w) => {
    const at = weeklyAttempts.find((a) => a.week_id === w.id);
    return { ...w, status: at ? "passed" : "available", score: at ? at.score : null, total: at ? at.total : w.questions.length };
  });

  res.json({
    diagnosticTaken: Boolean(scores),
    quickChecks: { count: quickChecks.length, avgPct: quickAvg },
    finalExam: finalAttempt || null,
    weekly,
    finalQuestionCount: FINAL_Q.length,
  });
});

learnerRouter.get("/exam/final/questions", (_req, res) => {
  res.json({ questions: FINAL_Q });
});

learnerRouter.post("/exam/final", async (req, res) => {
  const { answers, flags } = req.body || {};
  const score = FINAL_Q.filter((q, i) => answers?.[i] === q.a).length;
  const passed = score / FINAL_Q.length >= 0.7;
  await query(
    "INSERT INTO final_exam_attempts (user_id, answers, flags, score, total, passed) VALUES ($1,$2,$3,$4,$5,$6)",
    [req.user!.id, JSON.stringify(answers || {}), JSON.stringify(flags || {}), score, FINAL_Q.length, passed]
  );

  const byCat: Record<string, { c: number; t: number }> = {};
  FINAL_Q.forEach((q, i) => {
    const b = byCat[q.cat] || (byCat[q.cat] = { c: 0, t: 0 });
    b.t++;
    if (answers?.[i] === q.a) b.c++;
  });
  const topics = Object.entries(byCat).map(([name, v]) => ({ name, pct: Math.round((v.c / v.t) * 100) }));

  res.json({ score, total: FINAL_Q.length, passed, topics });
});

learnerRouter.get("/weekly/:id", async (req, res) => {
  const user = req.user!;
  const dbUser = (await query("SELECT cohort FROM users WHERE id = $1", [user.id])).rows[0];
  const cohort = dbUser?.cohort || "fresher";
  const { planned } = await getLearnerWeeks(user.id, cohort);
  const test = weeklyTestsFor(planned).find((t) => t.id === req.params.id);
  if (!test) return res.status(404).json({ error: "Not found." });
  const last = (
    await query(
      "SELECT answers, score, total, taken_at FROM weekly_test_attempts WHERE user_id=$1 AND week_id=$2 ORDER BY taken_at DESC LIMIT 1",
      [user.id, req.params.id]
    )
  ).rows[0];
  res.json({ test, lastAttempt: last || null });
});

learnerRouter.post("/weekly/:id", async (req, res) => {
  const user = req.user!;
  const dbUser = (await query("SELECT cohort FROM users WHERE id = $1", [user.id])).rows[0];
  const cohort = dbUser?.cohort || "fresher";
  const { planned } = await getLearnerWeeks(user.id, cohort);
  const test = weeklyTestsFor(planned).find((t) => t.id === req.params.id);
  if (!test) return res.status(404).json({ error: "Not found." });
  const { answers } = req.body || {};
  const score = test.questions.filter((q, i) => answers?.[i] === q.a).length;
  await query(
    "INSERT INTO weekly_test_attempts (user_id, week_id, answers, score, total) VALUES ($1,$2,$3,$4,$5)",
    [user.id, test.id, JSON.stringify(answers || {}), score, test.questions.length]
  );
  res.json({ score, total: test.questions.length });
});

learnerRouter.get("/progress", async (req, res) => {
  const user = req.user!;
  const dbUser = (await query("SELECT cohort FROM users WHERE id = $1", [user.id])).rows[0];
  const cohort = dbUser?.cohort || "fresher";
  const ref = await getRefData();
  const { planned, scores } = await getLearnerWeeks(user.id, cohort);
  const overall = overallProgress(planned);
  const cw = currentWeek(planned);
  const fo = firstOpen(planned);

  const quickChecks = (await query("SELECT score, total FROM quiz_attempts WHERE user_id=$1", [user.id])).rows;
  const quickAvg = quickChecks.length
    ? Math.round((quickChecks.reduce((a, r) => a + r.score / r.total, 0) / quickChecks.length) * 100)
    : null;
  const finalAttempt = (
    await query(
      "SELECT score, total, passed FROM final_exam_attempts WHERE user_id=$1 ORDER BY taken_at DESC LIMIT 1",
      [user.id]
    )
  ).rows[0];

  const caps = scores || Object.fromEntries(CAPS.map((c) => [c, 50]));
  const weekBars = planned.map((w) => {
    const done = w.modules.filter((m) => m.status === "done").length;
    const pct = w.modules.length ? Math.round((done / w.modules.length) * 100) : 0;
    return { n: w.n, pct };
  });

  res.json({
    cohortMeta: cohortMetaOf(ref, cohort),
    overall,
    quickChecks: { count: quickChecks.length, avgPct: quickAvg },
    diagnosticTaken: Boolean(scores),
    finalExam: finalAttempt || null,
    caps,
    weekBars,
    currentWeek: cw,
    firstOpen: fo,
  });
});

learnerRouter.get("/targets", (_req, res) => res.json({ targets: TARGETS }));
