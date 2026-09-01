import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { api } from "../../api";
import { Spinner } from "../../components/ui";

const TABS = [
  ["learn", "Learn"],
  ["understand", "Understand"],
  ["example", "Register entry"],
  ["template", "Use the template"],
  ["mistakes", "Common mistakes"],
  ["qa", "Q&A"],
  ["quiz", "Quick check"],
] as const;

const STAKEHOLDERS = [
  { r: "Project Manager", d: "Owns the artifact, its accuracy and its review cadence." },
  { r: "Delivery Lead", d: "Reviews quality and feasibility before it is issued." },
  { r: "PMO", d: "Owns the template, version and repository location." },
  { r: "Client Sponsor", d: "Receives or approves, depending on the artifact." },
];

const QA_STATIC = [
  { q: "Do I have to use the approved template?", a: "Yes for Mandatory items. Raise it with the PMO if the approved template does not fit, rather than forking it." },
  { q: "Who reviews this on my first attempt?", a: "Your delivery lead, then the PMO. On your first two attempts expect a human review before the artifact is issued to a client." },
];

export function Module() {
  const { id } = useParams();
  const nav = useNavigate();
  const [data, setData] = useState<any>(null);
  const [tab, setTab] = useState<(typeof TABS)[number][0]>("learn");
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizResult, setQuizResult] = useState<{ score: number; total: number } | null>(null);

  useEffect(() => {
    setTab("learn");
    setQuizAnswers({});
    setQuizResult(null);
    api.get(`/learner/module/${id}`).then(setData);
  }, [id]);

  if (!data) return <Spinner />;
  const { week, module: mod, artifact: a, hasLink, quiz } = data;

  async function markComplete() {
    await api.post(`/learner/module/${mod.id}/complete`);
    setData((d: any) => ({ ...d, module: { ...d.module, status: "done", pct: 100 } }));
    setTab("quiz");
  }

  async function submitQuiz() {
    const r = await api.post<{ score: number; total: number }>(`/learner/module/${mod.id}/quiz`, { answers: quizAnswers });
    setQuizResult(r);
  }

  return (
    <div className="fade-in" style={{ maxWidth: 900 }}>
      <button className="btn btn-ghost" style={{ marginBottom: 16, padding: "6px 12px", fontSize: 12.5 }} onClick={() => nav("/app/path")}>
        ← Back to path
      </button>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 6 }}>
        <div>
          <div style={{ fontSize: 11.5, color: "var(--ink3)" }}>
            Phase {week.n} · {week.title}
          </div>
          <h1 style={{ fontSize: 25, marginTop: 4 }}>{mod.title}</h1>
        </div>
        <button className="btn btn-primary" onClick={markComplete} disabled={mod.status === "done"}>
          {mod.status === "done" ? "Completed ✓" : "Mark complete"}
        </button>
      </div>
      <div style={{ fontSize: 12.5, color: "var(--ink3)", marginBottom: 20 }}>
        {mod.dur} · {mod.diff}
      </div>

      <div style={{ display: "flex", gap: 18, borderBottom: "1px solid var(--line)", marginBottom: 22, overflowX: "auto" }}>
        {TABS.map(([k, label]) => (
          <button
            key={k}
            onClick={() => setTab(k)}
            style={{
              border: 0,
              background: "none",
              padding: "0 0 12px",
              fontSize: 13.5,
              whiteSpace: "nowrap",
              color: tab === k ? "var(--ink)" : "var(--ink3)",
              fontWeight: tab === k ? 500 : 400,
              borderBottom: tab === k ? "2px solid var(--acc)" : "2px solid transparent",
            }}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "learn" && (
        <div className="card card-pad" style={{ fontSize: 14.5, lineHeight: 1.7 }}>
          {a ? a.desc : `Guided activity in the enablement plan for ${week.title}. Work through it with your delivery lead and record the outcome.`}
        </div>
      )}

      {tab === "understand" && (
        <div style={{ display: "grid", gap: 14 }}>
          <div className="card card-pad">
            <div style={{ fontWeight: 500, marginBottom: 8 }}>When it's used</div>
            <div style={{ fontSize: 13.5, color: "var(--ink2)" }}>
              {a ? `Used: ${a.freq || "as required"}. Classification: ${a.req}. Review status: ${a.status}.` : `Scheduled in ${week.effort || "this phase"}.`}
            </div>
          </div>
          <div className="card card-pad">
            <div style={{ fontWeight: 500, marginBottom: 10 }}>Who's involved</div>
            <div style={{ display: "grid", gap: 10 }}>
              {STAKEHOLDERS.map((s) => (
                <div key={s.r} style={{ display: "flex", gap: 12, fontSize: 13.5 }}>
                  <div style={{ width: 130, flexShrink: 0, fontWeight: 500 }}>{s.r}</div>
                  <div style={{ color: "var(--ink2)" }}>{s.d}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === "example" && (
        <div className="card card-pad" style={{ display: "grid", gap: 12 }}>
          {a ? (
            <>
              <Row h="Register entry" b={`#${a.no} · Phase ${a.phase} · ${a.req}`} />
              <Row h="What it is" b={a.desc} />
              <Row h="When it is used" b={a.freq || "As required."} />
              <Row h="Outstanding PMO feedback" b={a.remark || "None recorded."} />
              <Row h="Publication status" b={a.status + (hasLink ? " · live link published" : " · link pending")} />
            </>
          ) : (
            <>
              <Row h="Activity" b={mod.title} />
              <Row h="Scheduled" b={week.effort || "This phase"} />
              <Row h="Evidence of completion" b="Reviewed with the delivery lead and recorded against the plan." />
            </>
          )}
        </div>
      )}

      {tab === "template" && (
        <div className="card card-pad">
          <div style={{ fontWeight: 500, marginBottom: 10 }}>Resources</div>
          <div style={{ display: "grid", gap: 8 }}>
            {[
              { kind: hasLink ? "LIVE" : "PEND", name: hasLink ? "Approved template — SharePoint" : "Approved template — link pending" },
              { kind: "VIDEO", name: "Recorded walkthrough (placeholder)" },
              { kind: "DECK", name: "Training deck (placeholder)" },
              { kind: "DOC", name: "PMO Governance Framework & Delivery Playbook" },
            ].map((r) => (
              <div key={r.name} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", borderRadius: 9, border: "1px solid var(--line)" }}>
                <span className="pill" style={{ background: r.kind === "LIVE" ? "var(--okSoft)" : "var(--sunk)", color: r.kind === "LIVE" ? "var(--ok)" : "var(--ink3)" }}>
                  {r.kind}
                </span>
                <span style={{ fontSize: 13 }}>{r.name}</span>
              </div>
            ))}
          </div>
          {a?.link && a.link !== "[ADD LINK]" && (
            <a href={a.link} target="_blank" rel="noreferrer" style={{ display: "inline-block", marginTop: 14, fontSize: 13 }}>
              Open live document →
            </a>
          )}
        </div>
      )}

      {tab === "mistakes" && (
        <div style={{ display: "grid", gap: 10 }}>
          {(a && a.remark
            ? [
                { t: "PMO feedback on this template", d: a.remark },
                { t: "Created once, never reviewed", d: `Frequency in the register is ${a.freq || "continuous"}. An artifact outside its cadence is decoration.` },
                { t: "No named owner", d: "Every entry needs an owner and a review date, including entries owned by the client." },
              ]
            : [
                { t: "Treating this as documentation rather than a decision tool", d: "The artifact exists to support a decision." },
                { t: "Skipping it because the engagement feels small", d: "Mandatory items in the register are mandatory regardless of engagement size." },
              ]
          ).map((m) => (
            <div key={m.t} className="card card-pad">
              <div style={{ fontWeight: 500, marginBottom: 6 }}>{m.t}</div>
              <div style={{ fontSize: 13.5, color: "var(--ink2)" }}>{m.d}</div>
            </div>
          ))}
        </div>
      )}

      {tab === "qa" && (
        <div style={{ display: "grid", gap: 10 }}>
          {[...QA_STATIC, { q: "Where does the live document live?", a: hasLink ? "A live link is published in the register and is available from the Learn tab and the PM Toolkit." : "Not yet published — it is marked [ADD LINK] in the register and tracked in Content Studio." }].map((qa) => (
            <div key={qa.q} className="card card-pad">
              <div style={{ fontWeight: 500, marginBottom: 6 }}>{qa.q}</div>
              <div style={{ fontSize: 13.5, color: "var(--ink2)" }}>{qa.a}</div>
            </div>
          ))}
        </div>
      )}

      {tab === "quiz" && (
        <div className="card card-pad">
          {quiz.map((item: any, i: number) => (
            <div key={i} style={{ marginBottom: 20 }}>
              <div style={{ fontSize: 13.5, fontWeight: 500, marginBottom: 10 }}>
                0{i + 1}. {item.q}
              </div>
              <div style={{ display: "grid", gap: 8 }}>
                {item.opts.map((opt: string, j: number) => {
                  let style: React.CSSProperties = { border: "1.5px solid var(--line)" };
                  if (quizResult) {
                    if (j === item.a) style = { border: "1.5px solid var(--ok)", background: "var(--okSoft)" };
                    else if (quizAnswers[i] === j) style = { border: "1.5px solid var(--bad)", background: "var(--badSoft)" };
                  } else if (quizAnswers[i] === j) style = { border: "1.5px solid var(--acc)", background: "var(--accSoft)" };
                  return (
                    <button
                      key={j}
                      className="opt-btn"
                      style={style}
                      disabled={!!quizResult}
                      onClick={() => setQuizAnswers((qa) => ({ ...qa, [i]: j }))}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
          {!quizResult ? (
            <button className="btn btn-primary" onClick={submitQuiz} disabled={Object.keys(quizAnswers).length < quiz.length}>
              Submit
            </button>
          ) : (
            <div style={{ fontSize: 14, fontWeight: 500 }}>
              {quizResult.score} of {quizResult.total} correct
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function Row({ h, b }: { h: string; b: string }) {
  return (
    <div>
      <div style={{ fontSize: 11.5, color: "var(--ink3)", textTransform: "uppercase", letterSpacing: ".06em", marginBottom: 4 }}>{h}</div>
      <div style={{ fontSize: 13.5, color: "var(--ink)" }}>{b}</div>
    </div>
  );
}
