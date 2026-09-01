let PHASES = [], ARTIFACTS = [], COHORTS = {}, CERTS = [], ROADMAP = [], CERT_COUNTS = [];

const CAPS = ["Pre-Sales & Contracting","Initiation & Planning","Requirements & Design","Delivery Governance","Testing & Release","Transition & Closure"];
const PHASE_CAP = {1:0, 2:1, 5:1, 3:2, 4:2, 6:3, 11:3, 7:4, 8:4, 9:5, 10:5};

const COHORT_META = {
  fresher:  {label:"New PM — Fresher", desc:"No prior PM experience. Full 12-week artifact-by-artifact journey from pre-sales to closure.", meta:"12 weeks · 71 artifacts", exp:"New to PM"},
  mid:      {label:"New PM — Mid Level (5+ yrs)", desc:"Experience elsewhere. Six weeks on Celebal products, process and the artifact set.", meta:"6 weeks · 28 activities", exp:"5+ years"},
  existing: {label:"Existing PM at Celebal", desc:"Already delivering here. Four weeks validating the full register and closing gaps.", meta:"4 weeks · 75 artifacts", exp:"1+ years at CT"},
  senior:   {label:"New PM — Senior (10+ yrs)", desc:"Ten years or more. Accelerated four-week pass focused on Celebal process and governance.", meta:"4 weeks · 75 artifacts", exp:"10+ years"}
};

const DIAG = [
  {cat:"Pre-Sales & Contracting", q:"Which artifact is the single most often disputed post-award, and therefore must be version-controlled?", opts:["RFP / RFI Response Pack","Estimation Sheet (Effort & Pricing Model)","Project Kick-off Deck","Client Satisfaction Survey"], a:1},
  {cat:"Pre-Sales & Contracting", q:"What is the purpose of the MSA / Contract Commercial Summary Note?", opts:["To replace the SOW","A one-page extract of the obligations a PM must operate against","A finance-only document","A marketing summary"], a:1},
  {cat:"Initiation & Planning", q:"The Project Charter and the SOW overlap on scope. What distinguishes the Charter?", opts:["It is the client-facing contract","It formally authorises the project internally — objective, governance, success measures","It replaces the RACI","It is optional once an SOW exists"], a:1},
  {cat:"Requirements & Design", q:"The RTM should be provided in two variants. Which?", opts:["Draft and final","Waterfall (BRD→FRD→TC) and Agile (Epic→Story→AC→Test)","Client and internal","Manual and automated"], a:1},
  {cat:"Delivery Governance", q:"A dependency sits with the client's security team and is two weeks late. Where does it belong?", opts:["The WSR only","The RAID log, with a named owner outside your team and a date","The retrospective","The timesheet"], a:1},
  {cat:"Delivery Governance", q:"A change is instructed verbally by the client sponsor. What does the register require?", opts:["Proceed, then note it in the WSR","Raise a CR with impact on scope, schedule, cost, resource, risk and quality, plus an approval record","Add it to the backlog silently","Wait for closure"], a:1},
  {cat:"Testing & Release", q:"Why must SIT entry/exit criteria be quantified?", opts:["For audit formatting","Subjective exit criteria are always overruled under schedule pressure","To reduce the number of tests","Because the client asks for it"], a:1},
  {cat:"Transition & Closure", q:"What is the correct completion criterion for a knowledge transfer session?", opts:["The session was delivered","The recording was uploaded","The receiver confirms competency","The giver signs a form"], a:2}
];

const FINAL_Q = [
  {cat:"Pre-Sales & Contracting", q:"When should the qualification / go-no-go position be settled?", opts:["After the proposal is written","Before estimation effort is committed","At contract signature","During kickoff"], a:1},
  {cat:"Initiation & Planning", q:"Charter KPIs should be aligned to which downstream artifact?", opts:["The WSR dashboard, so status is traceable to charter commitments","The timesheet","The case study","The CSAT survey"], a:0},
  {cat:"Requirements & Design", q:"An NFR reads \u201cthe system must be fast\u201d. What is wrong with it?", opts:["Nothing","It is unquantified, so it is not a requirement","It belongs in the BRD","It needs client sign-off only"], a:1},
  {cat:"Delivery Governance", q:"Status has been green for six weeks and go-live is now at risk. What failed?", opts:["Too many meetings","Status reflected activity rather than trajectory","The tracker had too much detail","The RAID log was too long"], a:1},
  {cat:"Testing & Release", q:"When should the Go / No-Go be held?", opts:["On the morning of cutover","At least 48 hours before cutover so a no-go is still actionable","After deployment","At the steering committee only"], a:1},
  {cat:"Testing & Release", q:"What must the Cutover Plan & Runbook include beyond the task list?", opts:["A rehearsed dry run and an explicit point of no return","Only the deployment scripts","The test cases","The invoice schedule"], a:0},
  {cat:"Transition & Closure", q:"Hypercare exit should be tied to what?", opts:["A calendar date","Defect volume and severity trend against objective criteria","The client's request","Team availability"], a:1},
  {cat:"Transition & Closure", q:"A project is operationally complete. What is frequently left undone?", opts:["The kickoff deck","Financial closure and invoice reconciliation","The RAID log","The charter"], a:1}
];

const LEARNERS = [
  {name:"Priya Sharma", cohort:"mid", persona:"New PM — Mid Level", exp:"4 yrs", progress:72, diag:81, final:"Pending", last:"2h ago", risk:"On track", gap:"Testing & Release", action:"Encourage completion of Week 4 — Quality, Testing & UAT."},
  {name:"Rahul Menon", cohort:"fresher", persona:"New PM — Fresher", exp:"0 yrs", progress:34, diag:48, final:"Pending", last:"1d ago", risk:"At risk", gap:"Delivery Governance", action:"Pair with a mentor for the Week 6–8 execution artifacts."},
  {name:"Neha Iyer", cohort:"existing", persona:"Existing PM", exp:"6 yrs", progress:88, diag:87, final:"91%", last:"4h ago", risk:"On track", gap:"Transition & Closure", action:"Nominate as reviewer for the Hypercare templates."},
  {name:"Amit Deshpande", cohort:"senior", persona:"New PM — Senior", exp:"11 yrs", progress:64, diag:93, final:"Pending", last:"3d ago", risk:"Stalled", gap:"Requirements & Design", action:"Confirm bandwidth; path can compress to two weeks."},
  {name:"Sneha Kulkarni", cohort:"existing", persona:"Existing PM", exp:"5 yrs", progress:79, diag:84, final:"86%", last:"1h ago", risk:"On track", gap:"Pre-Sales & Contracting", action:"No action needed."},
  {name:"Anshul Verma", cohort:"fresher", persona:"New PM — Fresher", exp:"0 yrs", progress:38, diag:"—", final:"Pending", last:"Now", risk:"On track", gap:"Delivery Governance", action:"Complete the diagnostic to personalise the remaining phases."},
  {name:"Kavya Reddy", cohort:"mid", persona:"New PM — Mid Level", exp:"3 yrs", progress:56, diag:74, final:"Pending", last:"2d ago", risk:"On track", gap:"Delivery Governance", action:"Assign the RAID log and escalation matrix activity."},
  {name:"Vikram Nair", cohort:"senior", persona:"New PM — Senior", exp:"12 yrs", progress:41, diag:95, final:"Pending", last:"6d ago", risk:"At risk", gap:"Testing & Release", action:"Escalate: no activity in six days."},
  {name:"Ananya Bose", cohort:"fresher", persona:"New PM — Fresher", exp:"0 yrs", progress:62, diag:52, final:"Pending", last:"5h ago", risk:"On track", gap:"Requirements & Design", action:"No action needed."},
  {name:"Rohit Malhotra", cohort:"existing", persona:"Existing PM", exp:"7 yrs", progress:93, diag:89, final:"88%", last:"1d ago", risk:"Complete", gap:"—", action:"Enablement complete. Consider as content reviewer for the register."},
  {name:"Divya Pillai", cohort:"mid", persona:"New PM — Mid Level", exp:"2 yrs", progress:47, diag:69, final:"Pending", last:"4d ago", risk:"At risk", gap:"Initiation & Planning", action:"Check in on Week 2 blockers."},
  {name:"Karan Sethi", cohort:"fresher", persona:"New PM — Fresher", exp:"0 yrs", progress:29, diag:44, final:"Pending", last:"8d ago", risk:"Stalled", gap:"Pre-Sales & Contracting", action:"Escalate to reporting manager."}
];

const KB = [
  {k:["sow","rfp","difference","rfi"], a:"An RFP / RFI Response Pack is what Celebal sends to win the work: understanding of the ask, proposed approach, delivery model, team composition, assumptions, exclusions and a commercial summary. It establishes the promises the delivery team will later be held to.\n\nThe SOW (Scope of Work) comes after award. It is the contractual statement of in-scope and out-of-scope items, deliverables, acceptance criteria, milestones, assumptions, dependencies, commercial model (T&M / Fixed Bid / Managed Service) and the change-control mechanism.\n\nIn the register the RFP pack is Optional per opportunity; the SOW is Mandatory per engagement.", s:["Register #1 — RFP / RFI Response Pack","Register #3 — SOW (Scope of Work)","Phase 1: Pre-Sales & Deal Qualification"]},
  {k:["charter","contain","project charter"], a:"The Project Charter formally authorises the project — objective, business case, scope boundary, governance, success measures and named sponsor. It is Mandatory, created once at initiation.\n\nThe register's standing feedback on this template is specific: align the charter KPIs with the WSR dashboard so status reporting is traceable back to charter commitments. If a charter commitment cannot be reported weekly, it is not a measurable commitment.", s:["Register #5 — Project Charter","Phase 2: Initiation & Mobilisation"]},
  {k:["kickoff","kick-off","prepare","mobilis"], a:"Phase 2 (Initiation & Mobilisation) is eight artifacts, all Mandatory except where noted:\n\n1. Project Charter\n2. Delivery Plan and Assurance\n3. Stakeholder Register & Influence Map\n4. RACI Matrix\n5. Communication Plan & Governance Cadence\n6. Project Kick-off Deck (internal and client variants)\n7. Team Onboarding & Access Checklist\n8. Resource Onboarding / Deboarding & Notice Tracker\n\nTwo practical notes carried in the register: capture typical client-side lead times per access type so mobilisation plans are realistic, and include a joint client/vendor RACI example — most disputes are cross-boundary, not internal.", s:["Phase 2: Initiation & Mobilisation","Register #5–#12"]},
  {k:["wsr","status report","weekly"], a:"The WSR (Weekly Status Report) is Mandatory and weekly. Structure it for the reader: overall status with a stated reason rather than a colour alone, outcomes completed, plan for next week, risk and issue movement, and the decisions needed from the client with a date.\n\nRun the Internal Delivery Review Checklist in a fixed slot before the WSR is issued — board hygiene, ageing tickets, unassigned work, blocked items, risk movement and financial position. It catches problems before the client reports them to you.", s:["Register #31 — WSR","Register #43 — Internal Delivery Review Checklist"]},
  {k:["raid","risk","log","register"], a:"The RAID Log holds Risks, Assumptions, Issues and Dependencies. It is Mandatory and reviewed weekly, alongside a separate Risk Register & Mitigation Plan and an Issue Log & Escalation Matrix.\n\nThe common failure is entries without owners. Every risk needs likelihood, impact, mitigation, owner and review date; every assumption needs a validation date; every dependency needs a name outside your team. The register also flags any role with a single owner and no backup as an automatic RAID entry.", s:["Register #33 — RAID Log","Register #34 — Risk Register","Register #42 — Leave Plan & Resource Availability"]},
  {k:["certification","certified","pmp","exam","psm"], a:"Certification supports demonstrated competence; it does not replace it. No exam is funded before the corresponding enablement phase gate is passed.\n\nBy cohort, immediate (0–3 months):\n• Fresher — Databricks Fundamentals, AZ-900, DP-900, internal tooling proficiency\n• Mid level — the above plus PSM I and ITIL 4 Foundation\n• Existing PM — Databricks Fundamentals, PSM I, internal tooling\n• Senior — PMP if not already held, Databricks Fundamentals, AZ-900\n\nThe full 42-certification catalogue with prerequisites, cost, effort and cohort applicability is in the Certifications section.", s:["Certifications — Section A: Roadmap by level","Certifications — Section B: Catalogue"]},
  {k:["test","uat","sit","defect","quality"], a:"Phase 7 covers Test Strategy & Test Plan, the Test Case repository, the Defect Log with a severity matrix, the PET Test Execution Framework, SIT entry/exit criteria, the UAT Plan & Sign-off Form, CI/CD gates and performance testing.\n\nTwo rules the register is explicit about: severity must be defined before testing starts, not negotiated per defect; and SIT exit thresholds must be quantified, because subjective criteria are always overruled under schedule pressure. Business UAT testers must be named and their time formally committed before UAT begins.", s:["Phase 7: Quality, Testing & UAT","Register #44–#51"]},
  {k:["closure","close","handover","hypercare","transition"], a:"Closure is a contractual event, not an administrative one.\n\nPhase 9 (Hypercare & Service Transition) runs the Hypercare Plan with objective exit criteria, Incident Management & RCA, the Support Model / SLA document, the KT tracker, the Project Handover Document and the Operations Runbook.\n\nPhase 10 (Closure) then requires the Closure Report with client sign-off, Lessons Learned routed to a named PMO owner, the Case Study, CSAT, financial closure and invoice reconciliation, resource deboarding and the reusable asset contribution note. PMs frequently close projects operationally but not financially — the register calls this out directly.", s:["Phase 9: Hypercare & Service Transition","Phase 10: Closure & Post-Project"]},
  {k:["which","template","artifact","need","use"], a:"Tell me the situation and I will map it to the register. Broadly:\n\n• Opportunity arriving → RFP / RFI Response Pack, Estimation Sheet\n• Award → SOW, MSA Commercial Summary Note\n• Mobilising → Charter, Delivery Plan, Stakeholder Register, RACI, Comms Plan, Kick-off Deck\n• Analysing → BRD, FRD, User Stories standard, RTM, NFR checklist\n• Planning → Project Plan / WBS, Month-wise Execution Plan, Capacity Plan, Budget & Burn Tracker\n• Executing → WSR, MSR deck, RAID, CR, Sprint metrics, Timesheet\n• Testing → Test Strategy, Defect Log, SIT / UAT sign-off\n• Releasing → Release Notes, Cutover Runbook, Go/No-Go, Rollback\n• Transitioning → Hypercare Plan, KT Tracker, Handover, Runbook\n• Closing → Closure Report, Lessons Learned, CSAT, Financial Closure\n\nThe \u201cWhich template do I need?\u201d tool in the PM Toolkit will do this from a description of your situation.", s:["PM Toolkit — 75-artifact register"]}
];

const RECIPES = [
  {k:["won","new project","start execution","mobilis","kickoff","kick-off"], title:"Mobilising a newly won project", items:[
    {n:"SOW (Scope of Work)", w:"The contractual boundary every later conversation traces back to.", when:"At award, before mobilisation."},
    {n:"MSA / Contract Commercial Summary Note", w:"The obligations you must actually operate against, on one page.", when:"At project award."},
    {n:"Project Charter", w:"Converts the contract into internal authority and governance.", when:"Once, at initiation."},
    {n:"Stakeholder Register & Influence Map", w:"Establishes who decides and who is merely informed.", when:"At initiation; reviewed monthly."},
    {n:"RACI Matrix", w:"Cross-boundary accountability — where most disputes actually occur.", when:"At initiation; updated on team change."},
    {n:"Team Onboarding & Access Checklist", w:"Client-side access lead times decide your real start date.", when:"Per resource onboarding."}
  ]},
  {k:["risk","slipping","late","recovery","behind","escalat"], title:"A project that is slipping", items:[
    {n:"RAID Log", w:"Get the real risks, issues and dependencies written down with owners.", when:"Immediately."},
    {n:"Issue Log & Escalation Matrix", w:"Defines who is told what, and when, before it becomes a surprise.", when:"This week."},
    {n:"CR (Change Request)", w:"If scope moved, the schedule and cost must formally move with it.", when:"Before the next steering committee."},
    {n:"Internal Delivery Review Checklist", w:"Run it before the WSR so the status you publish is the status you know.", when:"Weekly."},
    {n:"WSR (Weekly Status Report)", w:"Change the RAG honestly, with a stated reason and a specific ask.", when:"Next reporting cycle."}
  ]},
  {k:["close","closure","end","handover","finish","transition","hypercare"], title:"Closing a project", items:[
    {n:"Hypercare Plan & Exit Criteria", w:"Undefined exit criteria are a common source of unbilled effort.", when:"Post go-live."},
    {n:"KT Plan & Knowledge Transfer Tracker", w:"Completion is the receiver's confirmation, not the giver's session.", when:"Per exit / at transition."},
    {n:"Project Handover Document", w:"Solution, environments, access, known issues, open items, contacts.", when:"At handover."},
    {n:"Project Closure Report & Sign-off", w:"Closure is contractual — obtain written sign-off.", when:"At closure."},
    {n:"Financial Closure & Invoice Reconciliation", w:"Projects are routinely closed operationally but not financially.", when:"At closure."},
    {n:"Lessons Learned / Project Retrospective Report", w:"Routed to a named PMO owner, or nothing changes.", when:"At closure and per phase."}
  ]},
  {k:["rfp","rfi","bid","proposal","pre-sales","presales","opportunity","estimate"], title:"Responding to a new opportunity", items:[
    {n:"RFP / RFI Response Pack", w:"Structured answer against the client's evaluation criteria.", when:"Per opportunity."},
    {n:"Estimation Sheet (Effort & Pricing Model)", w:"The most disputed artifact post-award — version-control it.", when:"Per opportunity and at every re-baseline."},
    {n:"SOW (Scope of Work)", w:"Drafted as the deal firms up; defines acceptance, not intent.", when:"Per engagement."}
  ]},
  {k:["release","cutover","go-live","golive","deploy"], title:"Preparing a release or cutover", items:[
    {n:"Release Notes & Deployment Plan", w:"Sequence, config and database changes, named deployer and approver.", when:"Every release."},
    {n:"Cutover Plan & Runbook", w:"Minute-by-minute, rehearsed at least once before the live run.", when:"Per major release or migration."},
    {n:"Go / No-Go Readiness Checklist", w:"Held 48 hours ahead so a no-go is still actionable.", when:"Pre go-live."},
    {n:"Rollback & Contingency Plan", w:"Triggers, authority and the explicit point of no return.", when:"Per major release."},
    {n:"Production Deployment Approval / CAB Record", w:"Required in ITIL-governed client environments.", when:"Every production change."}
  ]}
];

function estDur(a){ return a.req === "Mandatory" ? "45m" : "30m"; }

function buildWeeks(cohort){
  const c = COHORTS[cohort];
  if (!c) return [];
  return c.stages.map((st, si) => {
    const modules = st.items.map((it, ii) => {
      const art = ARTIFACTS.find(a => a.name === it.name);
      return {
        id: cohort + "-" + st.n + "-" + ii,
        artNo: art ? art.no : null,
        title: it.name,
        dur: art ? estDur(art) : "40m",
        diff: art ? art.req : "Activity",
        link: it.link || (art ? art.link : ""),
        pct: 0,
        status: "todo"
      };
    });
    if (si === 0) modules.forEach((m,i) => { m.status = i < modules.length - 1 ? "done" : "active"; m.pct = i < modules.length - 1 ? 100 : 50; });
    if (si === 1 && modules[0]) { modules[0].status = "done"; modules[0].pct = 100; }
    const ph = PHASES.find(p => st.title.toLowerCase().indexOf(p.title.toLowerCase().slice(0,12)) >= 0);
    return {
      n: st.n,
      title: st.title,
      obj: "Phase " + st.n + " of the Celebal PM artifact register — " + modules.length + " item" + (modules.length===1?"":"s") + " covering " + st.title.toLowerCase() + ".",
      effort: st.timing || "",
      cap: CAPS[PHASE_CAP[ph ? ph.n : st.n] ?? 3],
      modules
    };
  });
}

class Component extends DCLogic {
  state = {
    stage: this.props.startStage || "landing",
    role: this.props.startRole || "learner",
    screen: this.props.startRole === "manager" ? "overview" : this.props.startRole === "admin" ? "admin" : "home",
    theme: this.props.defaultTheme || "light",
    cohort: "fresher",
    diagIdx: 0, diagAnswers: {}, capScores: null,
    weeks: [],
    openModule: null, moduleTab: "learn", quizAnswers: {}, quizDone: false,
    chat: [], chatInput: "", chatBusy: false,
    toolkitCat: "All", openArtifact: null, recipeInput: "", recipe: null,
    examOn: false, examIdx: 0, examAnswers: {}, examFlags: {}, examTime: 3600, examDone: false,
    openLearner: null, showEmail: false, certCohort: "fresher", pathFilter: "All"
  };

  tiltRef = React.createRef();

  componentDidMount(){
    document.body.setAttribute("data-theme", this.state.theme);
    this._mm = (e) => {
      const el = this.tiltRef.current; if (!el) return;
      const x = (e.clientX / window.innerWidth - 0.5), y = (e.clientY / window.innerHeight - 0.5);
      el.style.transform = "rotateY(" + (x * 7).toFixed(2) + "deg) rotateX(" + (-y * 5).toFixed(2) + "deg) translateZ(0)";
    };
    window.addEventListener("mousemove", this._mm);
    this._t = setInterval(() => {
      if (this.state.examOn && !this.state.examDone && this.state.examTime > 0)
        this.setState(s => ({examTime: s.examTime - 1}));
    }, 1000);
    import("./aritra-data.js").then(d => {
      PHASES = d.PHASES; ARTIFACTS = d.ARTIFACTS; COHORTS = d.COHORTS;
      CERTS = d.CERTS; ROADMAP = d.ROADMAP; CERT_COUNTS = d.CERT_COUNTS;
      this.setState({weeks: buildWeeks(this.state.cohort)});
    }).catch(e => console.error("data load failed", e));
  }
  componentWillUnmount(){ clearInterval(this._t); window.removeEventListener("mousemove", this._mm); }

  go = (screen) => this.setState({screen, openModule:null, openLearner:null, openArtifact:null, examOn:false});
  setTheme = () => {
    const t = this.state.theme === "light" ? "dark" : "light";
    document.body.setAttribute("data-theme", t);
    this.setState({theme:t});
  };
  pickCohort = (key) => this.setState({cohort:key, certCohort:key, weeks:buildWeeks(key), stage:"diag", diagIdx:0, diagAnswers:{}, capScores:null});

  answerDiag = (i) => {
    const idx = this.state.diagIdx;
    const ans = Object.assign({}, this.state.diagAnswers, {[idx]: i});
    if (idx + 1 >= DIAG.length) this.finishDiag(ans);
    else this.setState({diagAnswers: ans, diagIdx: idx + 1});
  };
  finishDiag = (ans) => {
    const buckets = {};
    DIAG.forEach((q,i) => { const b = buckets[q.cat] || (buckets[q.cat] = {c:0,t:0}); b.t++; if (ans[i] === q.a) b.c++; });
    const base = {"Pre-Sales & Contracting":52,"Initiation & Planning":58,"Requirements & Design":49,"Delivery Governance":55,"Testing & Release":46,"Transition & Closure":44};
    const scores = {};
    CAPS.forEach(c => {
      const b = buckets[c];
      scores[c] = b ? Math.max(18, Math.min(96, Math.round(base[c] * 0.45 + (b.c / b.t) * 55))) : base[c];
    });
    this.setState({capScores: scores, stage: "diagResult", weeks: this.applyPlan(scores)});
  };
  applyPlan = (scores) => {
    const w = JSON.parse(JSON.stringify(this.state.weeks));
    w.forEach(week => {
      const s = scores[week.cap] ?? 50;
      week.rec = s >= 80 ? "skip" : s < 55 ? "required" : "recommended";
      week.modules.forEach(m => {
        if (week.rec === "skip" && m.status === "todo") m.status = "skipped";
        if (week.rec !== "skip" && m.status === "skipped") m.status = "todo";
      });
    });
    return w;
  };
  skipDiag = () => { const ans = {}; DIAG.forEach((q,i) => { if (i % 3 !== 0) ans[i] = q.a; }); this.finishDiag(ans); };

  openModule = (id) => this.setState({openModule:id, moduleTab:"learn", quizAnswers:{}, quizDone:false, screen:"module"});
  openArtifactModule = (name) => {
    let hit = null;
    this.state.weeks.forEach(w => w.modules.forEach(m => { if (!hit && m.title === name) hit = m; }));
    if (hit) this.openModule(hit.id); else this.go("toolkit");
  };
  completeModule = (id) => {
    const w = JSON.parse(JSON.stringify(this.state.weeks));
    w.forEach(wk => wk.modules.forEach(m => { if (m.id === id){ m.status = "done"; m.pct = 100; } }));
    this.setState({weeks:w});
  };

  send = (text) => {
    const q = (text || this.state.chatInput).trim();
    if (!q) return;
    this.setState({chat: this.state.chat.concat([{role:"user", text:q}]), chatInput:"", chatBusy:true});
    setTimeout(() => {
      const low = q.toLowerCase();
      const hit = KB.find(e => e.k.filter(k => low.includes(k)).length >= 2) || KB.find(e => e.k.some(k => low.includes(k)));
      const reply = hit ? {role:"aritra", text:hit.a, sources:hit.s}
        : {role:"aritra", text:"I do not have an approved source for that yet.\n\nThis prototype answers from the Celebal PM artifact register, the four cohort enablement plans and the certification framework loaded into Aritra. In production it would also retrieve from SharePoint, the recorded sessions and the PMO FAQ set \u2014 and would say when no approved source exists rather than answering from general knowledge.", sources:["No approved source matched"]};
      this.setState(s => ({chat: s.chat.concat([reply]), chatBusy:false}));
    }, 800);
  };

  runRecipe = (text) => {
    const q = (text || this.state.recipeInput).toLowerCase();
    if (!q.trim()) return;
    const r = RECIPES.find(x => x.k.some(k => q.includes(k))) || RECIPES[0];
    this.setState({recipe:r, recipeInput: text || this.state.recipeInput});
  };

  startExam = () => this.setState({examOn:true, examIdx:0, examAnswers:{}, examFlags:{}, examTime:3600, examDone:false, screen:"assessments"});
  submitExam = () => this.setState({examDone:true});

  overall = () => {
    const all = this.state.weeks.flatMap(w => w.modules).filter(m => m.status !== "skipped");
    const done = all.filter(m => m.status === "done").length;
    return {done, total: all.length, pct: all.length ? Math.round(done / all.length * 100) : 0};
  };

  capNow = () => this.state.capScores || {"Pre-Sales & Contracting":52,"Initiation & Planning":58,"Requirements & Design":49,"Delivery Governance":55,"Testing & Release":46,"Transition & Closure":44};

  statusStyle = (st) => {
    const m = {
      done:{bg:"var(--okSoft)",fg:"var(--ok)",label:"Completed"},
      active:{bg:"var(--accSoft)",fg:"var(--acc)",label:"In progress"},
      todo:{bg:"var(--sunk)",fg:"var(--ink2)",label:"Not started"},
      skipped:{bg:"transparent",fg:"var(--ink3)",label:"Skipped"}
    };
    return m[st] || m.todo;
  };

  currentWeek = () => {
    const w = this.state.weeks.find(w => w.modules.some(m => m.status === "active"))
      || this.state.weeks.find(w => w.rec !== "skip" && w.modules.some(m => m.status === "todo"))
      || this.state.weeks[0];
    return w || {n:1, title:"Loading", obj:"", effort:"", cap:CAPS[0], modules:[]};
  };
  firstOpen = () => {
    const w = this.currentWeek();
    return w.modules.find(m => m.status === "active") || w.modules.find(m => m.status === "todo") || w.modules[0] || {id:null, title:"your next artifact", dur:""};
  };

  moduleData = (id) => {
    let week = null, m = null;
    this.state.weeks.forEach(w => w.modules.forEach(x => { if (x.id === id){ week = w; m = x; } }));
    if (!m) { week = this.currentWeek(); m = this.firstOpen(); }
    const art = m.artNo ? ARTIFACTS.find(a => a.no === m.artNo) : null;
    const hasLink = m.link && m.link !== "[ADD LINK]";
    return {week, m, art, hasLink};
  };

  pt = (i, r) => {
    const a = -Math.PI / 2 + i * (Math.PI * 2 / 6);
    return (120 + Math.cos(a) * 100 * r).toFixed(1) + "," + (120 + Math.sin(a) * 100 * r).toFixed(1);
  };
  polygon = (r) => [0,1,2,3,4,5].map(i => this.pt(i, r)).join(" ");

  quizFor = (art, m, week) => {
    if (!art) return [
      {q:"Where does this activity sit in the enablement plan?", opts:["Outside the plan","Phase " + week.n + " — " + week.title,"Only at closure","It is optional for every cohort"], a:1},
      {q:"What evidences completion?", opts:["Attendance","A completed artifact or assessment reviewed by the delivery lead","Self-declaration","Nothing"], a:1}
    ];
    return [
      {q:"Is " + art.name + " mandatory or optional in the Celebal register?", opts:["Mandatory","Optional"], a: art.req === "Mandatory" ? 0 : 1},
      {q:"How often is it used?", opts:[art.freq || "Continuous", "Only at closure", "Only during pre-sales", "Never after signature"], a:0},
      {q:"Which delivery phase owns it?", opts:["Phase " + week.n + " — " + week.title, "Phase 1 — Pre-Sales", "Phase 10 — Closure", "It is unassigned"], a:0}
    ];
  };

  renderVals(){
    const s = this.state;
    const o = this.overall();
    const caps = this.capNow();
    const cm = COHORT_META[s.cohort];

    const navMap = {
      learner:[["home","Home"],["path","My Learning Path"],["library","Artifact Library"],["toolkit","PM Toolkit"],["ask","Ask Aritra"],["certs","Certifications"],["assessments","Assessments"],["progress","My Progress"]],
      manager:[["overview","Program Dashboard"],["learners","Learner Progress"],["competency","Competency Insights"],["analytics","Assessment Analytics"],["content","Content Analytics"]],
      admin:[["admin","Content Studio"],["content","Content Analytics"]]
    };
    const items = navMap[s.role] || navMap.learner;
    const active = s.screen;
    const md = this.moduleData(s.openModule);
    const quiz = this.quizFor(md.art, md.m, md.week);
    const dq = DIAG[s.diagIdx];

    return {
      isLanding: s.stage === "landing",
      isPersona: s.stage === "persona",
      isDiag: s.stage === "diag",
      isDiagResult: s.stage === "diagResult",
      isApp: s.stage === "app",
      tiltRef: this.tiltRef,
      themeIcon: s.theme === "light" ? "\u25D1" : "\u25D0",
      toggleTheme: this.setTheme,
      signIn: () => this.setState({stage:"persona"}),
      goToolkit: () => this.setState({stage:"app", screen:"toolkit"}),
      goDiag: () => this.setState({stage:"diag"}),
      goAsk: () => this.go("ask"),
      enterApp: () => this.setState({stage:"app", screen:"home"}),
      retakeDiag: () => this.setState({stage:"diag", diagIdx:0, diagAnswers:{}}),

      storyArc: [
        {n:"01", label:"Which cohort are you?", note:"4 plans"},
        {n:"02", label:"What do you already know?", note:"Diagnostic"},
        {n:"03", label:"Your personalised phases", note:"11 phases"},
        {n:"04", label:"Learn the artifact", note:"75 templates"},
        {n:"05", label:"Use the approved template", note:"PM Toolkit"},
        {n:"06", label:"Ask Aritra", note:"AI assistant"},
        {n:"07", label:"Certify and validate", note:"42 credentials"}
      ],

      personaCards: ["fresher","mid","existing","senior"].map((k,i) => ({
        n: i + 1, title: COHORT_META[k].label, desc: COHORT_META[k].desc, meta: COHORT_META[k].meta,
        pick: () => this.pickCohort(k),
        style: s.cohort === k ? "border:2px solid var(--acc)" : "border:1px solid var(--line)"
      })),

      dq: dq,
      diagPos: s.diagIdx + 1,
      diagTotal: DIAG.length,
      diagBarStyle: "width:" + Math.round(s.diagIdx / DIAG.length * 100) + "%",
      dqOptions: dq.opts.map((t,i) => ({
        key: "ABCD"[i], text: t, pick: () => this.answerDiag(i),
        style: s.diagAnswers[s.diagIdx] === i ? "border:1.5px solid var(--acc);background:var(--accSoft)" : "border:1.5px solid var(--line)"
      })),
      diagBack: () => this.setState({diagIdx: Math.max(0, s.diagIdx - 1)}),
      diagSkipAll: this.skipDiag,

      capRows: CAPS.map(c => {
        const v = caps[c];
        const rec = v >= 80 ? "Skip" : v < 55 ? "Required" : "Recommended";
        const col = v >= 80 ? "var(--ok)" : v < 55 ? "var(--bad)" : "var(--warn)";
        const soft = v >= 80 ? "var(--okSoft)" : v < 55 ? "var(--badSoft)" : "var(--warnSoft)";
        return {name:c, scoreLabel: v + "%", rec, barStyle:"width:" + v + "%;background:" + col, pillStyle:"background:" + soft + ";color:" + col};
      }),
      diagSummary: (() => {
        const skips = CAPS.filter(c => caps[c] >= 80).length;
        const reqs = CAPS.filter(c => caps[c] < 55).length;
        const tot = s.weeks.reduce((a,w) => a + w.modules.filter(m => m.status !== "skipped").length, 0);
        return "Your " + cm.label + " plan now carries " + tot + " items across " + s.weeks.length + " phases. " + skips + " capability area" + (skips===1?"":"s") + " marked skip, " + reqs + " marked required.";
      })(),
      removedList: CAPS.filter(c => caps[c] >= 80).map(c => c).join(" \u00b7 ") || "Nothing skipped \u2014 every phase stays in your plan.",
      addedList: CAPS.filter(c => caps[c] < 55).map(c => c).join(" \u00b7 ") || "No critical gaps identified.",

      navGroupLabel: s.role === "learner" ? "Learner" : s.role === "manager" ? "Manager & Leadership" : "Content Owner",
      roleLabel: s.role === "learner" ? cm.label : s.role === "manager" ? "Program Leadership view" : "PMO Content Owner",
      navItems: items.map(([id,label]) => ({
        label, go: () => this.go(id),
        badge: id === "path" ? "P" + this.currentWeek().n : null,
        style: active === id || (id === "path" && active === "module") ? "background:var(--sunk);color:var(--ink);font-weight:500" : "color:var(--ink2)",
        dotStyle: active === id || (id === "path" && active === "module") ? "background:var(--acc)" : "background:var(--line2)"
      })),
      roleTabs: [["learner","Learner"],["manager","Leadership"],["admin","Admin"]].map(([id,label]) => ({
        label,
        go: () => this.setState({role:id, screen: id === "learner" ? "home" : id === "manager" ? "overview" : "admin", openModule:null, openLearner:null}),
        style: s.role === id ? "background:var(--surface);color:var(--ink);box-shadow:var(--sh1);font-weight:500" : "color:var(--ink2)"
      })),
      crumb: (s.role === "learner" ? "Learner" : s.role === "manager" ? "Leadership" : "Admin") + " / " + ((items.find(i => i[0] === s.screen) || [null,"Artifact"])[1]),

      scrHome: s.screen === "home",
      scrPath: s.screen === "path",
      scrModule: s.screen === "module",
      scrLibrary: s.screen === "library",
      scrToolkit: s.screen === "toolkit",
      scrAsk: s.screen === "ask",
      scrCerts: s.screen === "certs",
      scrAssess: s.screen === "assessments",
      scrProgress: s.screen === "progress",
      scrOverview: s.screen === "overview",
      scrLearners: s.screen === "learners",
      scrCompetency: s.screen === "competency",
      scrAnalytics: s.screen === "analytics",
      scrContent: s.screen === "content",
      scrAdmin: s.screen === "admin",

      todayLabel: cm.label + " \u00b7 " + cm.meta,
      overallPct: o.pct,
      overallLabel: o.done + " of " + o.total + " items completed",
      overallBar: "width:" + o.pct + "%",
      nextLine: s.capScores ? "Your plan is tuned to your diagnostic." : "Take the diagnostic to shorten your plan.",
      continueLearning: () => { const m = this.firstOpen(); if (m.id) this.openModule(m.id); else this.go("path"); },
      goPath: () => this.go("path"),
      diagCtaLabel: s.capScores ? "Retake diagnostic" : "Take the diagnostic \u2192",
      profileRows: [
        {k:"Cohort", v: cm.label},
        {k:"Experience", v: cm.exp},
        {k:"Plan", v: cm.meta},
        {k:"Diagnostic", v: s.capScores ? Math.round(CAPS.reduce((a,c) => a + caps[c], 0) / 6) + "%" : "Not taken"},
        {k:"Reporting manager", v:"Abhishek Goyal"}
      ],
      curWeek: this.currentWeek(),
      curModules: this.currentWeek().modules.slice(0,8).map(m => {
        const st = this.statusStyle(m.status);
        return {title:m.title, dur:m.dur, diff:m.diff, statusLabel:st.label,
          pillStyle:"background:" + st.bg + ";color:" + st.fg,
          barStyle:"width:" + m.pct + "%", pctLabel: m.pct + "% complete",
          open: () => this.openModule(m.id)};
      }),
      homeCards: [
        {kicker:"PM Toolkit", title:"Which template do I need?", desc:"Describe your situation and Aritra maps it to artifacts from the 75-item Celebal register, in order.", cta:"Open the toolkit", go:() => this.go("toolkit")},
        {kicker:"Ask Aritra", title:"Stuck on an artifact?", desc:"Ask what a Charter must contain, how the RAID log is reviewed, or which certification comes first.", cta:"Start a conversation", go:() => this.go("ask")},
        {kicker:"Certifications", title:"42-credential framework", desc:"Cohort-mapped roadmap with prerequisites, effort, cost and sponsorship route. No funding before phase-gate sign-off.", cta:"See your track", go:() => this.go("certs")}
      ],
      badges: (() => {
        const done = s.weeks.map(w => ({t:w.title, done: w.modules.length && w.modules.every(m => m.status === "done" || m.status === "skipped")}));
        return s.weeks.slice(0,6).map((w,i) => ({
          name: "Phase " + w.n, note: w.title.length > 26 ? w.title.slice(0,26) + "\u2026" : w.title,
          style: done[i] && done[i].done ? "background:var(--accSoft);border-color:var(--accLine)" : "",
          markStyle: done[i] && done[i].done ? "background:var(--acc)" : "background:var(--line2)"
        }));
      })(),

      pathSubtitle: s.capScores
        ? cm.label + " plan, adjusted after your diagnostic. Phases marked skip stay available if you want them."
        : cm.label + " plan, straight from the Celebal enablement workbook. Take the diagnostic and phases you already know will collapse.",
      hoursLeft: Math.round(s.weeks.reduce((a,w) => a + (w.rec === "skip" ? 0 : w.modules.length * 0.6), 0)),
      pathWeeks: s.weeks.map(w => {
        const done = w.modules.filter(m => m.status === "done").length;
        const pct = w.modules.length ? Math.round(done / w.modules.length * 100) : 0;
        const rec = w.rec || "required";
        const recMap = {required:["Required","var(--accSoft)","var(--acc)"], recommended:["Recommended","var(--warnSoft)","var(--warn)"], optional:["Optional","var(--sunk)","var(--ink3)"], skip:["Skipped \u2014 you know this","var(--okSoft)","var(--ok)"]};
        const r = recMap[rec];
        return {
          n:w.n, title:w.title, obj:w.obj, effort:w.effort || "\u2014", count:w.modules.length,
          recLabel:r[0], recStyle:"background:" + r[1] + ";color:" + r[2],
          barStyle:"width:" + pct + "%",
          dotStyle:"background:" + (pct === 100 ? "var(--ok)" : done > 0 ? "var(--acc)" : "var(--line2)"),
          cardStyle: rec === "skip" ? "opacity:.62" : "",
          modules: w.modules.map(m => {
            const st = this.statusStyle(m.status);
            return {title:m.title, dur:m.dur, statusLabel:st.label, dotStyle:"background:" + st.fg,
              rowStyle: m.status === "active" ? "border-color:var(--accLine);background:var(--accSoft)" : "",
              open: () => this.openModule(m.id)};
          })
        };
      }),

      mod: (() => {
        const st = this.statusStyle(md.m.status || "todo");
        const a = md.art;
        const phase = PHASES.find(p => md.week.title.toLowerCase().indexOf(p.title.toLowerCase().slice(0,12)) >= 0);
        const tl = PHASES.map(p => p.title);
        return {
          title: md.m.title, week: md.week.n, weekTitle: md.week.title,
          dur: md.m.dur, diff: md.m.diff, cap: md.week.cap,
          statusLabel: st.label, pillStyle: "background:" + st.bg + ";color:" + st.fg,
          overview: a ? a.desc : "Guided activity in the Celebal enablement plan for this cohort. Work through it with your delivery lead and record the outcome against your plan.",
          what: a ? a.desc : md.m.title,
          when: a ? ("Used: " + (a.freq || "as required") + ". Classification: " + a.req + ". Review status in the register: " + a.status + ".") : ("Scheduled in " + (md.week.effort || "this phase") + " of the " + cm.label + " plan."),
          look: a
            ? [a.req === "Mandatory" ? "This artifact is Mandatory in the register \u2014 absence is an audit finding." : "Optional in the register \u2014 use where the engagement warrants it.",
               "Frequency: " + (a.freq || "as required"),
               a.remark || "No outstanding PMO feedback recorded against this template.",
               md.hasLink ? "A live document link is published for this artifact." : "No live link yet \u2014 the PMO is still publishing this template.",
               "Owner review status: " + a.status]
            : ["Complete the activity with your delivery lead", "Record the outcome against your enablement plan", "Raise anything unclear in Ask Aritra"],
          stakeholders: [
            {r:"Project Manager", d:"Owns the artifact, its accuracy and its review cadence."},
            {r:"Delivery Lead", d:"Reviews quality and feasibility before it is issued."},
            {r:"PMO", d:"Owns the template, version and repository location."},
            {r:"Client Sponsor", d:"Receives or approves, depending on the artifact."}
          ],
          mistakes: (a && a.remark)
            ? [{t:"PMO feedback on this template", d:a.remark},
               {t:"Created once, never reviewed", d:"Frequency in the register is " + (a.freq || "continuous") + ". An artifact outside its cadence is decoration."},
               {t:"No named owner", d:"Every entry needs an owner and a review date, including entries owned by the client."}]
            : [{t:"Treating this as documentation rather than a decision tool", d:"The artifact exists to support a decision. If no decision depends on it, the format is wrong."},
               {t:"Skipping it because the engagement feels small", d:"Mandatory items in the register are mandatory regardless of engagement size."}],
          qa: [
            {q:"Do I have to use the approved template?", a:"Yes for Mandatory items. The Template Naming, Versioning & Repository Standard (register #75) exists to prevent near-identical templates proliferating. If the approved template does not fit, raise it with the PMO rather than forking it."},
            {q:"Who reviews this on my first attempt?", a:"Your delivery lead, then the PMO. The register records a Review Owner and a review status per template; on your first two attempts expect a human review before the artifact is issued to a client."},
            {q:"Where does the live document live?", a: md.hasLink ? "A live link is published against this artifact in the register and is available from the Learn tab and the PM Toolkit." : "The live link is not yet published for this artifact. It is marked [ADD LINK] in the register and is tracked in Content Studio."}
          ],
          example: a ? [
            {h:"Register entry", b:"#" + a.no + " \u00b7 Phase " + a.phase + " \u00b7 " + a.req},
            {h:"What it is", b:a.desc},
            {h:"When it is used", b:a.freq || "As required."},
            {h:"Outstanding PMO feedback", b:a.remark || "None recorded."},
            {h:"Publication status", b:a.status + (md.hasLink ? " \u00b7 live link published" : " \u00b7 link pending")}
          ] : [
            {h:"Activity", b:md.m.title},
            {h:"Scheduled", b:md.week.effort || "This phase"},
            {h:"Evidence of completion", b:"Reviewed with the delivery lead and recorded against the plan."}
          ],
          templateName: a ? a.name : md.m.title,
          resources: [
            {kind: md.hasLink ? "LIVE" : "PEND", name: md.hasLink ? "Approved template \u2014 SharePoint" : "Approved template \u2014 link pending"},
            {kind:"VIDEO", name:"Recorded walkthrough (placeholder)"},
            {kind:"DECK", name:"Training deck (placeholder)"},
            {kind:"DOC", name:"PMO Governance Framework & Delivery Playbook"}
          ],
          timeline: tl.map((t,i) => ({
            label: (i+1) + ". " + t, arrow: i < tl.length - 1,
            style: (phase && t === phase.title) ? "background:var(--accSoft);border-color:var(--accLine);color:var(--acc);font-weight:500" : "background:var(--surface2);color:var(--ink2)"
          }))
        };
      })(),
      completeLabel: md.m.status === "done" ? "Completed \u2713" : "Mark complete",
      markComplete: () => { if (md.m.id) this.completeModule(md.m.id); this.setState({moduleTab:"quiz"}); },
      goToolkitScreen: () => this.go("toolkit"),
      modTabs: [["learn","Learn"],["understand","Understand"],["example","Register entry"],["template","Use the template"],["mistakes","Common mistakes"],["qa","Q&A"],["quiz","Quick check"]].map(([id,label]) => ({
        label, go: () => this.setState({moduleTab:id}),
        style: s.moduleTab === id ? "color:var(--ink);border-bottom-color:var(--acc);font-weight:500" : "color:var(--ink3)"
      })),
      tabLearn: s.moduleTab === "learn",
      tabUnderstand: s.moduleTab === "understand",
      tabExample: s.moduleTab === "example",
      tabTemplate: s.moduleTab === "template",
      tabMistakes: s.moduleTab === "mistakes",
      tabQa: s.moduleTab === "qa",
      tabQuiz: s.moduleTab === "quiz",
      quizItems: quiz.map((item,i) => ({
        num: "0" + (i+1), q: item.q,
        opts: item.opts.map((t,j) => {
          let style = "border:1.5px solid var(--line)";
          if (s.quizDone) {
            if (j === item.a) style = "border:1.5px solid var(--ok);background:var(--okSoft)";
            else if (s.quizAnswers[i] === j) style = "border:1.5px solid var(--bad);background:var(--badSoft)";
          } else if (s.quizAnswers[i] === j) style = "border:1.5px solid var(--acc);background:var(--accSoft)";
          return {text:t, style, pick: () => { if (s.quizDone) return; this.setState({quizAnswers: Object.assign({}, s.quizAnswers, {[i]: j})}); }};
        })
      })),
      quizPending: !s.quizDone,
      quizScored: s.quizDone,
      submitQuiz: () => this.setState({quizDone:true}),
      resetQuiz: () => this.setState({quizDone:false, quizAnswers:{}}),
      quizPct: Math.round(quiz.filter((it,i) => s.quizAnswers[i] === it.a).length / quiz.length * 100),
      quizColor: (() => { const p = quiz.filter((it,i) => s.quizAnswers[i] === it.a).length / quiz.length; return "color:" + (p >= 0.8 ? "var(--ok)" : p >= 0.5 ? "var(--warn)" : "var(--bad)"); })(),
      quizLabel: quiz.filter((it,i) => s.quizAnswers[i] === it.a).length + " of " + quiz.length + " correct",
      quizAdvice: (() => {
        const p = quiz.filter((it,i) => s.quizAnswers[i] === it.a).length / quiz.length;
        return p >= 0.8 ? "Recorded against your capability score. Move to the next artifact in this phase."
          : p >= 0.5 ? "Close. Re-read the register entry, particularly classification and frequency, then retry."
          : "Worth another pass through the Learn tab before you retry.";
      })(),

      libFilters: ["All"].concat(PHASES.map(p => p.title)).map(f => ({
        label: f === "All" ? "All phases" : f,
        go: () => this.setState({pathFilter: f}),
        style: s.pathFilter === f ? "background:var(--ink);color:var(--bg);border:1px solid var(--ink)" : "background:var(--surface);border:1px solid var(--line);color:var(--ink2)"
      })),
      libModules: ARTIFACTS.filter(a => {
        if (s.pathFilter === "All") return true;
        const p = PHASES.find(p => p.title === s.pathFilter);
        return p && a.phase === p.n;
      }).map(a => {
        let found = null;
        s.weeks.forEach(w => w.modules.forEach(m => { if (!found && m.title === a.name) found = m; }));
        const st = this.statusStyle(found ? found.status : "todo");
        return {week: a.phase, title: a.name, dur: estDur(a), diff: a.req,
          statusLabel: found ? st.label : "Not in your plan",
          dotStyle: "background:" + st.fg,
          open: () => found ? this.openModule(found.id) : this.setState({screen:"toolkit", toolkitCat: (PHASES.find(p => p.n === a.phase) || {}).title || "All", openArtifact: a.no})};
      }),

      recipeInput: s.recipeInput,
      onRecipeInput: (e) => this.setState({recipeInput: e.target.value}),
      onRecipeKey: (e) => { if (e.key === "Enter") this.runRecipe(); },
      runRecipeBtn: () => this.runRecipe(),
      recipeExamples: ["I just won a new project and need to start execution", "My project is slipping", "We received an RFP", "We go live next month", "The project is closing"].map(t => ({label:t, go: () => this.runRecipe(t)})),
      hasRecipe: !!s.recipe,
      recipeTitle: s.recipe ? s.recipe.title : "",
      recipeItems: (s.recipe ? s.recipe.items : []).map((r,i) => ({
        n: "0" + (i+1), name: r.n, why: r.w, when: r.when,
        go: () => this.openArtifactModule(r.n)
      })),
      tkFilters: ["All"].concat(PHASES.map(p => p.title)).map(f => ({
        label: f === "All" ? "All phases" : f.length > 24 ? f.slice(0,24) + "\u2026" : f,
        go: () => this.setState({toolkitCat: f}),
        style: s.toolkitCat === f ? "background:var(--ink);color:var(--bg);border:1px solid var(--ink)" : "background:var(--surface);border:1px solid var(--line);color:var(--ink2)"
      })),
      artifacts: ARTIFACTS.filter(a => {
        if (s.toolkitCat === "All") return true;
        const p = PHASES.find(p => p.title === s.toolkitCat);
        return p && a.phase === p.n;
      }).map(a => ({
        cat: "Phase " + a.phase + " \u00b7 " + ((PHASES.find(p => p.n === a.phase) || {}).title || ""),
        name: a.name, desc: a.desc.length > 190 ? a.desc.slice(0,190) + "\u2026" : a.desc,
        owner: a.req, stage: a.freq || "As required",
        badge: (a.link && a.link !== "[ADD LINK]") ? "LIVE" : "PENDING",
        badgeStyle: (a.link && a.link !== "[ADD LINK]") ? "background:var(--okSoft);color:var(--ok)" : "background:var(--warnSoft);color:var(--warn)",
        open: () => this.setState({openArtifact: a.no})
      })),
      artifactOpen: !!s.openArtifact,
      art: (() => {
        const a = ARTIFACTS.find(x => x.no === s.openArtifact) || ARTIFACTS[0] || {name:"", desc:"", freq:"", req:"", remark:"", phase:1, status:"", link:""};
        return {
          cat: "Register #" + a.no, name: a.name, desc: a.desc,
          owner: a.req, stage: (PHASES.find(p => p.n === a.phase) || {}).title || "",
          when: a.freq || "As required.",
          mistakes: [a.remark || "No outstanding PMO feedback recorded.", "Review status: " + a.status, (a.link && a.link !== "[ADD LINK]") ? "Live document link published." : "Live link not yet published \u2014 tracked in Content Studio."],
          goModule: () => { this.setState({openArtifact:null}); this.openArtifactModule(a.name); }
        };
      })(),
      closeArtifact: () => this.setState({openArtifact:null}),

      chatEmpty: s.chat.length === 0,
      chatBusy: s.chatBusy,
      chatInput: s.chatInput,
      onChatInput: (e) => this.setState({chatInput: e.target.value}),
      onChatKey: (e) => { if (e.key === "Enter") this.send(); },
      sendChat: () => this.send(),
      chatMsgs: s.chat.map(m => ({
        text: m.text, hasSources: !!m.sources, sources: m.sources || [],
        wrapStyle: m.role === "user" ? "align-items:flex-end" : "align-items:flex-start",
        bubbleStyle: m.role === "user" ? "background:oklch(0.72 0.11 190);color:oklch(0.17 0.02 210)" : "background:oklch(1 0 0 / .07);color:oklch(0.94 0.006 200);border:1px solid oklch(1 0 0 / .08)"
      })),
      prompts: [
        "Explain SOW vs RFP",
        "What should a project charter contain?",
        "Help me prepare for project kickoff",
        "Explain the WSR to a new PM",
        "What should I include in a RAID log?",
        "Which certification should I take first?",
        "What does the register require at closure?"
      ].map(t => ({label:t, go: () => this.send(t)})),
      sources: [
        {name:"PM artifact register (75)", state:"Loaded", dot:"background:var(--ok)"},
        {name:"Cohort enablement plans (4)", state:"Loaded", dot:"background:var(--ok)"},
        {name:"Certification framework (42)", state:"Loaded", dot:"background:var(--ok)"},
        {name:"SharePoint document library", state:"Mock", dot:"background:var(--warn)"},
        {name:"Recorded sessions", state:"Mock", dot:"background:var(--warn)"}
      ],

      certCohortTabs: [["fresher","Fresher"],["mid","Mid (5+)"],["existing","Existing PM"],["senior","Senior (10+)"]].map(([k,label]) => ({
        label, go: () => this.setState({certCohort:k}),
        style: s.certCohort === k ? "background:var(--ink);color:var(--bg);border:1px solid var(--ink)" : "background:var(--surface);border:1px solid var(--line);color:var(--ink2)"
      })),
      certTrack: (() => {
        const c = (COHORTS[s.certCohort] || {}).certs || {};
        return [
          {label:"Immediate — 0–3 months", v: c.immediate || ""},
          {label:"Next — 3–12 months", v: c.next || ""},
          {label:"Aspirational — 12 months+", v: c.aspirational || ""}
        ];
      })(),
      certPrinciple: ((COHORTS[s.certCohort] || {}).certs || {}).principle || "",
      certRows: CERTS.map(c => {
        const level = c[s.certCohort] || "Not Applicable";
        const colour = level === "Mandatory" ? ["var(--accSoft)","var(--acc)"] : level === "Recommended" ? ["var(--warnSoft)","var(--warn)"] : level === "Optional" ? ["var(--sunk)","var(--ink2)"] : ["transparent","var(--ink3)"];
        return {name:c.name, body:c.body, cat:c.cat.replace(/^[A-G]\.\s*/, ""), effort:c.effort, cost:c.cost, window:c.window,
          why: c.why, level, levelStyle:"background:" + colour[0] + ";color:" + colour[1],
          rowStyle: level === "Not Applicable" ? "opacity:.5" : ""};
      }),
      certCounts: (() => {
        const key = {fresher:"New PM - Fresher", mid:"New PM - Mid (<5 yrs)", existing:"Existing PMs", senior:"New PM - Senior (10+ yrs)"}[s.certCohort];
        const row = CERT_COUNTS.find(c => c.cohort === key) || {mandatory:0, recommended:0, optional:0, na:0};
        return [
          {label:"Mandatory", value:row.mandatory}, {label:"Recommended", value:row.recommended},
          {label:"Optional", value:row.optional}, {label:"Certified to date", value:0}
        ];
      })(),

      examIdle: !s.examOn,
      examRunning: s.examOn && !s.examDone,
      examDone: s.examDone,
      assessCards: [
        {kicker:"Before learning", title:"PM Capability Diagnostic", desc:"Eight scenario questions across the six capability areas of the Celebal register. Determines which phases you can skip.",
         qs: DIAG.length + " questions", time:"~10 min", status: s.capScores ? "Completed" : "Not taken",
         pillStyle: s.capScores ? "background:var(--okSoft);color:var(--ok)" : "background:var(--sunk);color:var(--ink2)",
         cta: s.capScores ? "Retake diagnostic" : "Take diagnostic \u2192",
         btnStyle:"background:var(--sunk);color:var(--ink)", go: () => this.setState({stage:"diag", diagIdx:0, diagAnswers:{}})},
        {kicker:"During learning", title:"Artifact Quick Checks", desc:"A short check at the end of each artifact — classification, frequency and owning phase. Immediate score, retry freely.",
         qs:"2–3 questions", time:"~2 min", status:"Ongoing", pillStyle:"background:var(--accSoft);color:var(--acc)",
         cta:"Go to current artifact \u2192", btnStyle:"background:var(--sunk);color:var(--ink)",
         go: () => { const m = this.firstOpen(); if (m.id) { this.openModule(m.id); this.setState({moduleTab:"quiz"}); } }},
        {kicker:"Final phase", title:"Final Assessment", desc:"Validates capability across the register. Results are shared with the learner, the reporting manager and program leadership.",
         qs: FINAL_Q.length + " sample questions", time:"60 min", status: s.examDone ? "Completed" : "Available",
         pillStyle: s.examDone ? "background:var(--okSoft);color:var(--ok)" : "background:var(--warnSoft);color:var(--warn)",
         cta: s.examDone ? "Retake assessment" : "Start final assessment \u2192",
         btnStyle:"background:var(--acc);color:var(--accInk)", go: this.startExam}
      ],
      examQ: FINAL_Q[s.examIdx],
      examPos: s.examIdx + 1,
      examTotal: FINAL_Q.length,
      examBar: "width:" + Math.round((s.examIdx + 1) / FINAL_Q.length * 100) + "%",
      examClock: Math.floor(s.examTime / 60) + ":" + String(s.examTime % 60).padStart(2, "0"),
      timerStyle: s.examTime < 300 ? "color:var(--bad)" : "color:var(--ink)",
      flagLabel: s.examFlags[s.examIdx] ? "Marked for review" : "Mark for review",
      flagStyle: s.examFlags[s.examIdx] ? "border-color:var(--warn);color:var(--warn);background:var(--warnSoft)" : "",
      flagQ: () => this.setState({examFlags: Object.assign({}, s.examFlags, {[s.examIdx]: !s.examFlags[s.examIdx]})}),
      examOptions: FINAL_Q[s.examIdx].opts.map((t,i) => ({
        key:"ABCD"[i], text:t,
        style: s.examAnswers[s.examIdx] === i ? "border:1.5px solid var(--acc);background:var(--accSoft)" : "border:1.5px solid var(--line)",
        pick: () => this.setState({examAnswers: Object.assign({}, s.examAnswers, {[s.examIdx]: i})})
      })),
      examPrev: () => this.setState({examIdx: Math.max(0, s.examIdx - 1)}),
      examNext: () => { if (s.examIdx + 1 >= FINAL_Q.length) this.submitExam(); else this.setState({examIdx: s.examIdx + 1}); },
      examNextLabel: s.examIdx + 1 >= FINAL_Q.length ? "Submit assessment" : "Next \u2192",
      examDots: FINAL_Q.map((q,i) => ({
        n:i + 1, go: () => this.setState({examIdx:i}),
        style: i === s.examIdx ? "background:var(--acc);color:var(--accInk);border-color:var(--acc)"
          : s.examFlags[i] ? "background:var(--warnSoft);color:var(--warn);border-color:var(--warn)"
          : s.examAnswers[i] !== undefined ? "background:var(--sunk);color:var(--ink)" : "background:var(--surface);color:var(--ink3)"
      })),
      examPct: Math.round(FINAL_Q.filter((q,i) => s.examAnswers[i] === q.a).length / FINAL_Q.length * 100),
      examColor: (() => { const p = FINAL_Q.filter((q,i) => s.examAnswers[i] === q.a).length / FINAL_Q.length; return "color:" + (p >= 0.7 ? "var(--ok)" : p >= 0.5 ? "var(--warn)" : "var(--bad)"); })(),
      examStatus: FINAL_Q.filter((q,i) => s.examAnswers[i] === q.a).length / FINAL_Q.length >= 0.7 ? "PASSED" : "NOT YET PASSED",
      examStatusStyle: FINAL_Q.filter((q,i) => s.examAnswers[i] === q.a).length / FINAL_Q.length >= 0.7 ? "background:var(--okSoft);color:var(--ok)" : "background:var(--badSoft);color:var(--bad)",
      examTopics: (() => {
        const b = {};
        FINAL_Q.forEach((q,i) => { const x = b[q.cat] || (b[q.cat] = {c:0,t:0}); x.t++; if (s.examAnswers[i] === q.a) x.c++; });
        return Object.keys(b).map(k => {
          const pct = Math.round(b[k].c / b[k].t * 100);
          const col = pct >= 70 ? "var(--ok)" : pct >= 50 ? "var(--warn)" : "var(--bad)";
          return {name:k, pct, barStyle:"width:" + pct + "%;background:" + col};
        });
      })(),
      examStrengths: (() => {
        const b = {};
        FINAL_Q.forEach((q,i) => { const x = b[q.cat] || (b[q.cat] = {c:0,t:0}); x.t++; if (s.examAnswers[i] === q.a) x.c++; });
        const good = Object.keys(b).filter(k => b[k].c / b[k].t >= 0.7);
        return good.length ? good.join(", ") : "None at pass level yet \u2014 review the topic scores above.";
      })(),
      examGaps: (() => {
        const b = {};
        FINAL_Q.forEach((q,i) => { const x = b[q.cat] || (b[q.cat] = {c:0,t:0}); x.t++; if (s.examAnswers[i] === q.a) x.c++; });
        const bad = Object.keys(b).filter(k => b[k].c / b[k].t < 0.7);
        return bad.length ? bad.join(", ") + " \u2014 the related phases have been returned to your plan." : "No significant gaps.";
      })(),
      showEmail: s.showEmail,
      hideEmail: !s.showEmail,
      emailBtnLabel: s.showEmail ? "Hide notification preview" : "Preview results notification",
      toggleEmail: () => this.setState({showEmail: !s.showEmail}),
      emailBody: (() => {
        const pct = Math.round(FINAL_Q.filter((q,i) => s.examAnswers[i] === q.a).length / FINAL_Q.length * 100);
        return "Anshul Verma has completed the Aritra PM Enablement final assessment.\n\nCohort: " + cm.label + "\nScore: " + pct + "%\nStatus: " + (pct >= 70 ? "Passed" : "Not yet passed") + "\nEnablement plan completion: " + o.pct + "%\n\nA phase-level breakdown, capability scores and the recommended next artifacts are available in the Aritra program dashboard.\n\n\u2014 Aritra PM Enablement Program \u00b7 Celebal Technologies";
      })(),

      progressKpis: [
        {label:"Overall", value:o.pct + "%", note:o.done + " of " + o.total + " items"},
        {label:"Phases", value:s.weeks.length, note:cm.meta},
        {label:"Quick checks", value:"4", note:"average 78%"},
        {label:"Diagnostic", value: s.capScores ? Math.round(CAPS.reduce((a,c) => a + caps[c], 0) / 6) + "%" : "\u2014", note: s.capScores ? "taken" : "not taken"},
        {label:"Final", value: s.examDone ? Math.round(FINAL_Q.filter((q,i) => s.examAnswers[i] === q.a).length / FINAL_Q.length * 100) + "%" : "Pending", note:"final phase"}
      ],
      ring1: this.polygon(0.33), ring2: this.polygon(0.66), ring3: this.polygon(1),
      radarPts: CAPS.map((c,i) => this.pt(i, caps[c] / 100)).join(" "),
      radarLabels: CAPS.map((c,i) => {
        const a = -Math.PI / 2 + i * (Math.PI * 2 / 6);
        return {name: c.length > 20 ? c.split(" ")[0] : c, pct: caps[c],
          style: "left:" + (50 + Math.cos(a) * 64) + "%;top:" + (50 + Math.sin(a) * 64) + "%"};
      }),
      weekBars: s.weeks.map(w => {
        const done = w.modules.filter(m => m.status === "done").length;
        const pct = w.modules.length ? Math.round(done / w.modules.length * 100) : 0;
        return {n:w.n, style:"height:" + Math.max(6, pct) + "%;background:" + (pct > 0 ? "var(--acc)" : "var(--sunk)")};
      }),
      nextActions: [
        {title:"Continue " + this.firstOpen().title, note:"Phase " + this.currentWeek().n + " \u00b7 " + this.currentWeek().title, go: () => { const m = this.firstOpen(); if (m.id) this.openModule(m.id); }},
        {title:"Close your lowest capability", note: CAPS.reduce((lo,c) => caps[c] < caps[lo] ? c : lo, CAPS[0]) + " \u00b7 " + Math.min.apply(null, CAPS.map(c => caps[c])) + "%", go: () => this.go("path")},
        {title:"Book your first certification", note:"Immediate track for " + cm.label, go: () => this.go("certs")}
      ],

      kpis: [
        {label:"Total learners", value:"124", delta:"+18 this month", deltaStyle:"color:var(--ok)"},
        {label:"Active", value:"86%", delta:"107 active in 14 days", deltaStyle:"color:var(--ink3)"},
        {label:"Completion", value:"62%", delta:"+9 pts vs last cohort", deltaStyle:"color:var(--ok)"},
        {label:"Avg score", value:"81%", delta:"pass mark 70%", deltaStyle:"color:var(--ink3)"},
        {label:"Templates live", value:"6 / 75", delta:"register publication in progress", deltaStyle:"color:var(--warn)"},
        {label:"At risk", value:"14", delta:"no activity in 7 days", deltaStyle:"color:var(--bad)"}
      ],
      personaRows: [
        {name:"Existing PM", n:42, completion:81, score:88, barStyle:"width:81%"},
        {name:"New PM — Fresher", n:31, completion:55, score:76, barStyle:"width:55%"},
        {name:"New PM — Mid (5+)", n:29, completion:68, score:82, barStyle:"width:68%"},
        {name:"New PM — Senior (10+)", n:22, completion:72, score:91, barStyle:"width:72%"}
      ],
      gapRows: [
        {name:"Testing & Release", pct:54}, {name:"Transition & Closure", pct:59},
        {name:"Requirements & Design", pct:68}, {name:"Delivery Governance", pct:74},
        {name:"Pre-Sales & Contracting", pct:79}, {name:"Initiation & Planning", pct:85}
      ].map(g => ({...g, barStyle:"width:" + g.pct + "%;background:" + (g.pct < 65 ? "var(--bad)" : g.pct < 80 ? "var(--warn)" : "var(--ok)")})),
      goLearners: () => this.go("learners"),
      atRisk: LEARNERS.filter(l => l.risk === "At risk" || l.risk === "Stalled").map(l => ({
        name:l.name, persona:l.persona, action:l.action, risk:l.risk,
        riskStyle: l.risk === "Stalled" ? "background:var(--badSoft);color:var(--bad)" : "background:var(--warnSoft);color:var(--warn)",
        go: () => this.setState({openLearner:l.name, screen:"learners"})
      })),
      learnerRows: LEARNERS.map(l => ({
        name:l.name, persona:l.persona, exp:l.exp, progress:l.progress, diag:l.diag, final:l.final, risk:l.risk,
        initials: l.name.split(" ").map(x => x[0]).join(""),
        avStyle:"background:var(--accSoft);color:var(--acc)",
        barStyle:"width:" + l.progress + "%",
        riskStyle: l.risk === "Complete" ? "background:var(--okSoft);color:var(--ok)"
          : l.risk === "On track" ? "background:var(--sunk);color:var(--ink2)"
          : l.risk === "At risk" ? "background:var(--warnSoft);color:var(--warn)"
          : "background:var(--badSoft);color:var(--bad)",
        go: () => this.setState({openLearner:l.name})
      })),
      learnerOpen: !!s.openLearner,
      closeLearner: () => this.setState({openLearner:null}),
      ld: (() => {
        const l = LEARNERS.find(x => x.name === s.openLearner) || LEARNERS[0];
        const stages = ((COHORTS[l.cohort] || {}).stages) || [];
        return {
          name:l.name, persona:l.persona, exp:l.exp, progress:l.progress,
          diag: l.diag === "\u2014" ? "\u2014" : l.diag + "%", final:l.final,
          action:l.action, last:l.last, gap:l.gap,
          initials: l.name.split(" ").map(x => x[0]).join(""),
          avStyle:"background:var(--accSoft);color:var(--acc)",
          weeks: stages.map((w,i) => ({
            n:w.n, title:w.title,
            barStyle:"width:" + Math.max(0, Math.min(100, Math.round((l.progress - i * 7) * 1.5))) + "%"
          }))
        };
      })(),
      matrixCols: ["Fresher","Mid (5+)","Existing","Senior (10+)"],
      matrixCells: (() => {
        const data = {
          "Pre-Sales & Contracting":[58,74,84,90], "Initiation & Planning":[71,86,93,96],
          "Requirements & Design":[62,79,86,91], "Delivery Governance":[64,77,86,92],
          "Testing & Release":[48,58,64,71], "Transition & Closure":[51,61,68,74]
        };
        const out = [];
        CAPS.forEach(c => {
          out.push({label:c, style:"text-align:left;padding-left:20px;font-family:Geist;font-size:13.5px;color:var(--ink)"});
          data[c].forEach(v => {
            const col = v >= 80 ? "var(--okSoft)" : v >= 60 ? "var(--warnSoft)" : "var(--badSoft)";
            const fg = v >= 80 ? "var(--ok)" : v >= 60 ? "var(--warn)" : "var(--bad)";
            out.push({label: v + "%", style:"background:" + col + ";color:" + fg});
          });
        });
        return out;
      })(),
      insights: [
        {kicker:"Largest gap", text:"Testing & Release sits below 60% for the two junior cohorts. Phase 7 and 8 artifacts \u2014 SIT exit criteria, UAT sign-off, cutover runbook \u2014 are where new PMs are least confident."},
        {kicker:"Content risk", text:"Only six of 75 register templates carry a published live link. Learners are reading descriptions of artifacts they cannot yet open, which caps practical completion."},
        {kicker:"Recommendation", text:"Prioritise publication of the Phase 6 and Phase 7 templates, then re-run the diagnostic across the cohort to measure movement."}
      ],
      distBars: [["<50",4],["50-59",7],["60-69",11],["70-79",18],["80-89",22],["90-100",13]].map(([label,n]) => ({
        label, style:"height:" + (n / 22 * 100) + "%;background:" + (label === "<50" || label === "50-59" ? "var(--bad)" : "var(--acc)")
      })),
      missed: [
        {q:"When the Go / No-Go must be held for a no-go to be actionable", cat:"Testing & Release", pct:38},
        {q:"What makes an NFR a requirement rather than a wish", cat:"Requirements & Design", pct:41},
        {q:"Correct completion criterion for a KT session", cat:"Transition & Closure", pct:44},
        {q:"Which artifact is most disputed post-award", cat:"Pre-Sales & Contracting", pct:52},
        {q:"Charter KPIs and their link to the WSR dashboard", cat:"Initiation & Planning", pct:57}
      ],
      deltaCards: [
        {persona:"Fresher", final:"76%", diag:"52%", delta:"+24"},
        {persona:"Mid (5+)", final:"82%", diag:"69%", delta:"+13"},
        {persona:"Existing", final:"88%", diag:"79%", delta:"+9"},
        {persona:"Senior (10+)", final:"91%", diag:"85%", delta:"+6"}
      ],
      contentRows: ARTIFACTS.slice(0,14).map((a,i) => {
        const starts = 124 - i * 6;
        const completion = Math.max(28, 92 - i * 4);
        const quizAvg = [88,84,79,91,72,68,81,58,63,86,74,61,77,69][i % 14];
        return {title:a.name, week:a.phase, starts, completion, barStyle:"width:" + completion + "%",
          quiz:quizAvg, quizStyle:"color:" + (quizAvg >= 80 ? "var(--ok)" : quizAvg >= 65 ? "var(--warn)" : "var(--bad)")};
      }),
      adminStats: [
        {label:"Artifacts in register", value: ARTIFACTS.length, note:"across 11 phases"},
        {label:"Live links published", value: ARTIFACTS.filter(a => a.link && a.link !== "[ADD LINK]").length, note:"remainder marked [ADD LINK]"},
        {label:"Mandatory", value: ARTIFACTS.filter(a => a.req === "Mandatory").length, note:ARTIFACTS.filter(a => a.req !== "Mandatory").length + " optional"},
        {label:"Certifications", value: CERTS.length, note:"7 categories, 4 cohorts"}
      ],
      adminRows: ARTIFACTS.map(a => ({
        title: a.name, week: a.phase,
        personas: a.freq || "As required",
        req: a.req,
        reqStyle: a.req === "Mandatory" ? "background:var(--accSoft);color:var(--acc)" : "background:var(--sunk);color:var(--ink3)",
        source: (a.link && a.link !== "[ADD LINK]") ? "LIVE" : "PENDING"
      }))
    };
  }
}
