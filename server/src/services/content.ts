import { query } from "../db/pool.js";

export const CAPS = [
  "Pre-Sales & Contracting",
  "Initiation & Planning",
  "Requirements & Design",
  "Delivery Governance",
  "Testing & Release",
  "Transition & Closure",
] as const;

const PHASE_CAP: Record<number, number> = {
  1: 0,
  2: 1,
  5: 1,
  3: 2,
  4: 2,
  6: 3,
  11: 3,
  7: 4,
  8: 4,
  9: 5,
  10: 5,
};

const BASE_CAP_SCORE: Record<string, number> = {
  "Pre-Sales & Contracting": 52,
  "Initiation & Planning": 58,
  "Requirements & Design": 49,
  "Delivery Governance": 55,
  "Testing & Release": 46,
  "Transition & Closure": 44,
};

export const DIAG = [
  { cat: "Pre-Sales & Contracting", q: "Which artifact is the single most often disputed post-award, and therefore must be version-controlled?", opts: ["RFP / RFI Response Pack", "Estimation Sheet (Effort & Pricing Model)", "Project Kick-off Deck", "Client Satisfaction Survey"], a: 1 },
  { cat: "Pre-Sales & Contracting", q: "What is the purpose of the MSA / Contract Commercial Summary Note?", opts: ["To replace the SOW", "A one-page extract of the obligations a PM must operate against", "A finance-only document", "A marketing summary"], a: 1 },
  { cat: "Initiation & Planning", q: "The Project Charter and the SOW overlap on scope. What distinguishes the Charter?", opts: ["It is the client-facing contract", "It formally authorises the project internally — objective, governance, success measures", "It replaces the RACI", "It is optional once an SOW exists"], a: 1 },
  { cat: "Requirements & Design", q: "The RTM should be provided in two variants. Which?", opts: ["Draft and final", "Waterfall (BRD→FRD→TC) and Agile (Epic→Story→AC→Test)", "Client and internal", "Manual and automated"], a: 1 },
  { cat: "Delivery Governance", q: "A dependency sits with the client's security team and is two weeks late. Where does it belong?", opts: ["The WSR only", "The RAID log, with a named owner outside your team and a date", "The retrospective", "The timesheet"], a: 1 },
  { cat: "Delivery Governance", q: "A change is instructed verbally by the client sponsor. What does the register require?", opts: ["Proceed, then note it in the WSR", "Raise a CR with impact on scope, schedule, cost, resource, risk and quality, plus an approval record", "Add it to the backlog silently", "Wait for closure"], a: 1 },
  { cat: "Testing & Release", q: "Why must SIT entry/exit criteria be quantified?", opts: ["For audit formatting", "Subjective exit criteria are always overruled under schedule pressure", "To reduce the number of tests", "Because the client asks for it"], a: 1 },
  { cat: "Transition & Closure", q: "What is the correct completion criterion for a knowledge transfer session?", opts: ["The session was delivered", "The recording was uploaded", "The receiver confirms competency", "The giver signs a form"], a: 2 },
];

export const FINAL_Q = [
  { cat: "Pre-Sales & Contracting", q: "When should the qualification / go-no-go position be settled?", opts: ["After the proposal is written", "Before estimation effort is committed", "At contract signature", "During kickoff"], a: 1 },
  { cat: "Initiation & Planning", q: "Charter KPIs should be aligned to which downstream artifact?", opts: ["The WSR dashboard, so status is traceable to charter commitments", "The timesheet", "The case study", "The CSAT survey"], a: 0 },
  { cat: "Requirements & Design", q: "An NFR reads “the system must be fast”. What is wrong with it?", opts: ["Nothing", "It is unquantified, so it is not a requirement", "It belongs in the BRD", "It needs client sign-off only"], a: 1 },
  { cat: "Delivery Governance", q: "Status has been green for six weeks and go-live is now at risk. What failed?", opts: ["Too many meetings", "Status reflected activity rather than trajectory", "The tracker had too much detail", "The RAID log was too long"], a: 1 },
  { cat: "Testing & Release", q: "When should the Go / No-Go be held?", opts: ["On the morning of cutover", "At least 48 hours before cutover so a no-go is still actionable", "After deployment", "At the steering committee only"], a: 1 },
  { cat: "Testing & Release", q: "What must the Cutover Plan & Runbook include beyond the task list?", opts: ["A rehearsed dry run and an explicit point of no return", "Only the deployment scripts", "The test cases", "The invoice schedule"], a: 0 },
  { cat: "Transition & Closure", q: "Hypercare exit should be tied to what?", opts: ["A calendar date", "Defect volume and severity trend against objective criteria", "The client's request", "Team availability"], a: 1 },
  { cat: "Transition & Closure", q: "A project is operationally complete. What is frequently left undone?", opts: ["The kickoff deck", "Financial closure and invoice reconciliation", "The RAID log", "The charter"], a: 1 },
];

export const KB = [
  { k: ["sow", "rfp", "difference", "rfi"], a: "An RFP / RFI Response Pack is what Celebal sends to win the work: understanding of the ask, proposed approach, delivery model, team composition, assumptions, exclusions and a commercial summary. It establishes the promises the delivery team will later be held to.\n\nThe SOW (Scope of Work) comes after award. It is the contractual statement of in-scope and out-of-scope items, deliverables, acceptance criteria, milestones, assumptions, dependencies, commercial model (T&M / Fixed Bid / Managed Service) and the change-control mechanism.\n\nIn the register the RFP pack is Optional per opportunity; the SOW is Mandatory per engagement.", s: ["Register #1 — RFP / RFI Response Pack", "Register #3 — SOW (Scope of Work)", "Phase 1: Pre-Sales & Deal Qualification"] },
  { k: ["charter", "contain", "project charter"], a: "The Project Charter formally authorises the project — objective, business case, scope boundary, governance, success measures and named sponsor. It is Mandatory, created once at initiation.\n\nThe register's standing feedback on this template is specific: align the charter KPIs with the WSR dashboard so status reporting is traceable back to charter commitments. If a charter commitment cannot be reported weekly, it is not a measurable commitment.", s: ["Register #5 — Project Charter", "Phase 2: Initiation & Mobilisation"] },
  { k: ["kickoff", "kick-off", "prepare", "mobilis"], a: "Phase 2 (Initiation & Mobilisation) is eight artifacts, all Mandatory except where noted:\n\n1. Project Charter\n2. Delivery Plan and Assurance\n3. Stakeholder Register & Influence Map\n4. RACI Matrix\n5. Communication Plan & Governance Cadence\n6. Project Kick-off Deck (internal and client variants)\n7. Team Onboarding & Access Checklist\n8. Resource Onboarding / Deboarding & Notice Tracker\n\nTwo practical notes carried in the register: capture typical client-side lead times per access type so mobilisation plans are realistic, and include a joint client/vendor RACI example — most disputes are cross-boundary, not internal.", s: ["Phase 2: Initiation & Mobilisation", "Register #5–#12"] },
  { k: ["wsr", "status report", "weekly"], a: "The WSR (Weekly Status Report) is Mandatory and weekly. Structure it for the reader: overall status with a stated reason rather than a colour alone, outcomes completed, plan for next week, risk and issue movement, and the decisions needed from the client with a date.\n\nRun the Internal Delivery Review Checklist in a fixed slot before the WSR is issued — board hygiene, ageing tickets, unassigned work, blocked items, risk movement and financial position. It catches problems before the client reports them to you.", s: ["Register #31 — WSR", "Register #43 — Internal Delivery Review Checklist"] },
  { k: ["raid", "risk", "log", "register"], a: "The RAID Log holds Risks, Assumptions, Issues and Dependencies. It is Mandatory and reviewed weekly, alongside a separate Risk Register & Mitigation Plan and an Issue Log & Escalation Matrix.\n\nThe common failure is entries without owners. Every risk needs likelihood, impact, mitigation, owner and review date; every assumption needs a validation date; every dependency needs a name outside your team. The register also flags any role with a single owner and no backup as an automatic RAID entry.", s: ["Register #33 — RAID Log", "Register #34 — Risk Register", "Register #42 — Leave Plan & Resource Availability"] },
  { k: ["certification", "certified", "pmp", "exam", "psm"], a: "Certification supports demonstrated competence; it does not replace it. No exam is funded before the corresponding enablement phase gate is passed.\n\nBy cohort, immediate (0–3 months):\n• Fresher — Databricks Fundamentals, AZ-900, DP-900, internal tooling proficiency\n• Mid level — the above plus PSM I and ITIL 4 Foundation\n• Existing PM — Databricks Fundamentals, PSM I, internal tooling\n• Senior — PMP if not already held, Databricks Fundamentals, AZ-900\n\nThe full 42-certification catalogue with prerequisites, cost, effort and cohort applicability is in the Certifications section.", s: ["Certifications — Section A: Roadmap by level", "Certifications — Section B: Catalogue"] },
  { k: ["test", "uat", "sit", "defect", "quality"], a: "Phase 7 covers Test Strategy & Test Plan, the Test Case repository, the Defect Log with a severity matrix, the PET Test Execution Framework, SIT entry/exit criteria, the UAT Plan & Sign-off Form, CI/CD gates and performance testing.\n\nTwo rules the register is explicit about: severity must be defined before testing starts, not negotiated per defect; and SIT exit thresholds must be quantified, because subjective criteria are always overruled under schedule pressure. Business UAT testers must be named and their time formally committed before UAT begins.", s: ["Phase 7: Quality, Testing & UAT", "Register #44–#51"] },
  { k: ["closure", "close", "handover", "hypercare", "transition"], a: "Closure is a contractual event, not an administrative one.\n\nPhase 9 (Hypercare & Service Transition) runs the Hypercare Plan with objective exit criteria, Incident Management & RCA, the Support Model / SLA document, the KT tracker, the Project Handover Document and the Operations Runbook.\n\nPhase 10 (Closure) then requires the Closure Report with client sign-off, Lessons Learned routed to a named PMO owner, the Case Study, CSAT, financial closure and invoice reconciliation, resource deboarding and the reusable asset contribution note. PMs frequently close projects operationally but not financially — the register calls this out directly.", s: ["Phase 9: Hypercare & Service Transition", "Phase 10: Closure & Post-Project"] },
  { k: ["which", "template", "artifact", "need", "use"], a: "Tell me the situation and I will map it to the register. Broadly:\n\n• Opportunity arriving → RFP / RFI Response Pack, Estimation Sheet\n• Award → SOW, MSA Commercial Summary Note\n• Mobilising → Charter, Delivery Plan, Stakeholder Register, RACI, Comms Plan, Kick-off Deck\n• Analysing → BRD, FRD, User Stories standard, RTM, NFR checklist\n• Planning → Project Plan / WBS, Month-wise Execution Plan, Capacity Plan, Budget & Burn Tracker\n• Executing → WSR, MSR deck, RAID, CR, Sprint metrics, Timesheet\n• Testing → Test Strategy, Defect Log, SIT / UAT sign-off\n• Releasing → Release Notes, Cutover Runbook, Go/No-Go, Rollback\n• Transitioning → Hypercare Plan, KT Tracker, Handover, Runbook\n• Closing → Closure Report, Lessons Learned, CSAT, Financial Closure\n\nThe “Which template do I need?” tool in the PM Toolkit will do this from a description of your situation.", s: ["PM Toolkit — 75-artifact register"] },
];

export const RECIPES = [
  { k: ["won", "new project", "start execution", "mobilis", "kickoff", "kick-off"], title: "Mobilising a newly won project", items: [
    { n: "SOW (Scope of Work)", w: "The contractual boundary every later conversation traces back to.", when: "At award, before mobilisation." },
    { n: "MSA / Contract Commercial Summary Note", w: "The obligations you must actually operate against, on one page.", when: "At project award." },
    { n: "Project Charter", w: "Converts the contract into internal authority and governance.", when: "Once, at initiation." },
    { n: "Stakeholder Register & Influence Map", w: "Establishes who decides and who is merely informed.", when: "At initiation; reviewed monthly." },
    { n: "RACI Matrix", w: "Cross-boundary accountability — where most disputes actually occur.", when: "At initiation; updated on team change." },
    { n: "Team Onboarding & Access Checklist", w: "Client-side access lead times decide your real start date.", when: "Per resource onboarding." },
  ]},
  { k: ["risk", "slipping", "late", "recovery", "behind", "escalat"], title: "A project that is slipping", items: [
    { n: "RAID Log", w: "Get the real risks, issues and dependencies written down with owners.", when: "Immediately." },
    { n: "Issue Log & Escalation Matrix", w: "Defines who is told what, and when, before it becomes a surprise.", when: "This week." },
    { n: "CR (Change Request)", w: "If scope moved, the schedule and cost must formally move with it.", when: "Before the next steering committee." },
    { n: "Internal Delivery Review Checklist", w: "Run it before the WSR so the status you publish is the status you know.", when: "Weekly." },
    { n: "WSR (Weekly Status Report)", w: "Change the RAG honestly, with a stated reason and a specific ask.", when: "Next reporting cycle." },
  ]},
  { k: ["close", "closure", "end", "handover", "finish", "transition", "hypercare"], title: "Closing a project", items: [
    { n: "Hypercare Plan & Exit Criteria", w: "Undefined exit criteria are a common source of unbilled effort.", when: "Post go-live." },
    { n: "KT Plan & Knowledge Transfer Tracker", w: "Completion is the receiver's confirmation, not the giver's session.", when: "Per exit / at transition." },
    { n: "Project Handover Document", w: "Solution, environments, access, known issues, open items, contacts.", when: "At handover." },
    { n: "Project Closure Report & Sign-off", w: "Closure is contractual — obtain written sign-off.", when: "At closure." },
    { n: "Financial Closure & Invoice Reconciliation", w: "Projects are routinely closed operationally but not financially.", when: "At closure." },
    { n: "Lessons Learned / Project Retrospective Report", w: "Routed to a named PMO owner, or nothing changes.", when: "At closure and per phase." },
  ]},
  { k: ["rfp", "rfi", "bid", "proposal", "pre-sales", "presales", "opportunity", "estimate"], title: "Responding to a new opportunity", items: [
    { n: "RFP / RFI Response Pack", w: "Structured answer against the client's evaluation criteria.", when: "Per opportunity." },
    { n: "Estimation Sheet (Effort & Pricing Model)", w: "The most disputed artifact post-award — version-control it.", when: "Per opportunity and at every re-baseline." },
    { n: "SOW (Scope of Work)", w: "Drafted as the deal firms up; defines acceptance, not intent.", when: "Per engagement." },
  ]},
  { k: ["release", "cutover", "go-live", "golive", "deploy"], title: "Preparing a release or cutover", items: [
    { n: "Release Notes & Deployment Plan", w: "Sequence, config and database changes, named deployer and approver.", when: "Every release." },
    { n: "Cutover Plan & Runbook", w: "Minute-by-minute, rehearsed at least once before the live run.", when: "Per major release or migration." },
    { n: "Go / No-Go Readiness Checklist", w: "Held 48 hours ahead so a no-go is still actionable.", when: "Pre go-live." },
    { n: "Rollback & Contingency Plan", w: "Triggers, authority and the explicit point of no return.", when: "Per major release." },
    { n: "Production Deployment Approval / CAB Record", w: "Required in ITIL-governed client environments.", when: "Every production change." },
  ]},
];

export type Artifact = {
  no: number;
  phase: number;
  name: string;
  link: string | null;
  desc: string | null;
  status: string | null;
  remark: string | null;
  freq: string | null;
  req: string | null;
};

export type Phase = { n: number; title: string };

export type CohortPlan = {
  cohort: string;
  label: string;
  description: string;
  meta: string;
  experience: string;
  stages: { n: number; title: string; timing: string; items: { no: number; timing: string; name: string; link: string }[] }[];
  certs: { immediate: string; next: string; aspirational: string; principle: string };
};

export type RefData = {
  phases: Phase[];
  artifacts: Artifact[];
  cohortPlans: Record<string, CohortPlan>;
};

let cache: RefData | null = null;
let cacheAt = 0;
const CACHE_MS = 15_000;

export async function getRefData(force = false): Promise<RefData> {
  if (!force && cache && Date.now() - cacheAt < CACHE_MS) return cache;

  const [phasesR, artifactsR, cohortsR] = await Promise.all([
    query("SELECT n, title FROM phases ORDER BY n"),
    query(
      "SELECT no, phase, name, link, desc_text as desc, status, remark, freq, req FROM artifacts ORDER BY no"
    ),
    query(
      "SELECT cohort, label, description, meta, experience, stages, certs FROM cohort_plans"
    ),
  ]);

  const cohortPlans: Record<string, CohortPlan> = {};
  for (const row of cohortsR.rows) {
    cohortPlans[row.cohort] = row as CohortPlan;
  }

  cache = {
    phases: phasesR.rows as Phase[],
    artifacts: artifactsR.rows as Artifact[],
    cohortPlans,
  };
  cacheAt = Date.now();
  return cache;
}

export function estDur(a: Artifact | undefined | null) {
  return a?.req === "Mandatory" ? "45m" : "30m";
}

export type ModuleStatus = "todo" | "done" | "skipped";
export type ModuleProgress = Record<string, { status: ModuleStatus; pct: number }>;

export type Module = {
  id: string;
  artNo: number | null;
  title: string;
  dur: string;
  diff: string;
  link: string;
  pct: number;
  status: ModuleStatus;
};

export type Week = {
  n: number;
  title: string;
  effort: string;
  cap: string;
  modules: Module[];
  rec?: "skip" | "required" | "recommended";
};

export function buildWeeks(
  cohort: string,
  ref: RefData,
  progress: ModuleProgress = {}
): Week[] {
  const plan = ref.cohortPlans[cohort];
  if (!plan) return [];
  return plan.stages.map((st) => {
    const modules: Module[] = st.items.map((it, ii) => {
      const art = ref.artifacts.find((a) => a.name === it.name);
      const id = `${cohort}-${st.n}-${ii}`;
      const p = progress[id];
      return {
        id,
        artNo: art ? art.no : null,
        title: it.name,
        dur: art ? estDur(art) : "40m",
        diff: art ? art.req ?? "Activity" : "Activity",
        link: it.link || art?.link || "",
        pct: p?.pct ?? 0,
        status: p?.status ?? "todo",
      };
    });
    const ph = ref.phases.find(
      (p) =>
        st.title.toLowerCase().indexOf(p.title.toLowerCase().slice(0, 12)) >=
        0
    );
    return {
      n: st.n,
      title: st.title,
      effort: st.timing || "",
      cap: CAPS[PHASE_CAP[ph ? ph.n : st.n] ?? 3],
      modules,
    };
  });
}

export function applyDiagnosticPlan(
  weeks: Week[],
  scores: Record<string, number> | null
): Week[] {
  if (!scores) return weeks;
  return weeks.map((week) => {
    const s = scores[week.cap] ?? 50;
    const rec: Week["rec"] = s >= 80 ? "skip" : s < 55 ? "required" : "recommended";
    const modules = week.modules.map((m) => {
      if (rec === "skip" && m.status === "todo") return { ...m, status: "skipped" as const };
      return m;
    });
    return { ...week, rec, modules };
  });
}

export function scoreDiagnostic(answers: Record<number, number>) {
  const buckets: Record<string, { c: number; t: number }> = {};
  DIAG.forEach((q, i) => {
    const b = buckets[q.cat] || (buckets[q.cat] = { c: 0, t: 0 });
    b.t++;
    if (answers[i] === q.a) b.c++;
  });
  const scores: Record<string, number> = {};
  for (const c of CAPS) {
    const b = buckets[c];
    scores[c] = b
      ? Math.max(18, Math.min(96, Math.round(BASE_CAP_SCORE[c] * 0.45 + (b.c / b.t) * 55)))
      : BASE_CAP_SCORE[c];
  }
  return scores;
}

export function defaultCapScores() {
  return { ...BASE_CAP_SCORE };
}

export function overallProgress(weeks: Week[]) {
  const all = weeks.flatMap((w) => w.modules).filter((m) => m.status !== "skipped");
  const done = all.filter((m) => m.status === "done").length;
  return { done, total: all.length, pct: all.length ? Math.round((done / all.length) * 100) : 0 };
}

export function currentWeek(weeks: Week[]): Week {
  const w =
    weeks.find((w) => w.rec !== "skip" && w.modules.some((m) => m.status === "todo")) ||
    weeks[0];
  return w || { n: 1, title: "Loading", effort: "", cap: CAPS[0], modules: [] };
}

export function firstOpen(weeks: Week[]): Module {
  const w = currentWeek(weeks);
  return (
    w.modules.find((m) => m.status === "todo") ||
    w.modules[0] || { id: "", artNo: null, title: "your next artifact", dur: "", diff: "", link: "", pct: 0, status: "todo" }
  );
}

export function quizFor(art: Artifact | null | undefined, week: Week) {
  if (!art) {
    return [
      { q: "Where does this activity sit in the enablement plan?", opts: ["Outside the plan", `Phase ${week.n} — ${week.title}`, "Only at closure", "It is optional for every cohort"], a: 1 },
      { q: "What evidences completion?", opts: ["Attendance", "A completed artifact or assessment reviewed by the delivery lead", "Self-declaration", "Nothing"], a: 1 },
    ];
  }
  return [
    { q: `Is ${art.name} mandatory or optional in the Celebal register?`, opts: ["Mandatory", "Optional"], a: art.req === "Mandatory" ? 0 : 1 },
    { q: "How often is it used?", opts: [art.freq || "Continuous", "Only at closure", "Only during pre-sales", "Never after signature"], a: 0 },
    { q: "Which delivery phase owns it?", opts: [`Phase ${week.n} — ${week.title}`, "Phase 1 — Pre-Sales", "Phase 10 — Closure", "It is unassigned"], a: 0 },
  ];
}

export const TARGETS = [
  { k: "library", label: "Artifact Library", note: "Publishes as a study item learners can open" },
  { k: "toolkit", label: "PM Toolkit", note: "Publishes as a downloadable template entry" },
  { k: "dictionary", label: "Data Dictionary", note: "Publishes extracted terms with both definitions" },
  { k: "assessment", label: "Assessments", note: "Generates questions for the weekly test bank" },
];

export function weeklyTestsFor(weeks: Week[]) {
  return weeks.map((w, i) => ({
    id: `wt${w.n}`,
    week: i + 1,
    phase: w.n,
    title: w.title,
    items: w.modules.length,
    questions: [
      { q: `Which statement best describes the purpose of ${w.modules[0] ? w.modules[0].title : w.title}?`, opts: ["It is an optional internal note", "It supports a specific delivery decision and has a named owner", "It replaces the project plan", "It is only produced at closure"], a: 1 },
      { q: `Phase ${w.n} (${w.title}) is scheduled for which point in your plan?`, opts: [w.effort || "This phase", "Only after go-live", "Before qualification", "It is unscheduled"], a: 0 },
      { q: "This phase contains how many items in your plan?", opts: [String(w.modules.length), String(w.modules.length + 3), "1", "Unlimited"], a: 0 },
      { q: "What evidences completion of an item in this phase?", opts: ["Attendance at the session", "A completed artifact reviewed by the delivery lead", "Self-declaration", "Nothing formal"], a: 1 },
      { q: "If an item in this phase is skipped, what should happen?", opts: ["Nothing", "It is recorded against your plan and visible to your reporting manager", "It is deleted", "The phase is removed"], a: 1 },
    ],
  }));
}
