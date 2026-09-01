import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api";
import { ProgressBar } from "../components/ui";

type Q = { cat: string; q: string; opts: string[]; a: number };

export function Diagnostic() {
  const nav = useNavigate();
  const [questions, setQuestions] = useState<Q[]>([]);
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [result, setResult] = useState<{ scores: Record<string, number> } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api.get<{ questions: Q[] }>("/learner/diagnostic/questions").then((d) => setQuestions(d.questions));
  }, []);

  async function submit(finalAnswers: Record<number, number>) {
    setSubmitting(true);
    try {
      const d = await api.post<{ scores: Record<string, number> }>("/learner/diagnostic", { answers: finalAnswers });
      setResult(d);
    } finally {
      setSubmitting(false);
    }
  }

  function pick(i: number) {
    const next = { ...answers, [idx]: i };
    setAnswers(next);
    if (idx + 1 >= questions.length) submit(next);
    else setIdx(idx + 1);
  }

  if (!questions.length) {
    return <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--ink3)" }}>Loading diagnostic…</div>;
  }

  if (result) {
    const caps = Object.entries(result.scores);
    const skips = caps.filter(([, v]) => v >= 80).length;
    const reqs = caps.filter(([, v]) => v < 55).length;
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
        <div className="card card-pad scale-in" style={{ width: 620, maxWidth: "100%" }}>
          <div style={{ fontSize: 11, letterSpacing: ".1em", textTransform: "uppercase", color: "var(--ink3)", marginBottom: 8 }}>
            Diagnostic complete
          </div>
          <h2 style={{ fontSize: 26, marginBottom: 6 }}>Your plan is now personalised</h2>
          <p style={{ fontSize: 14, color: "var(--ink2)", marginBottom: 22 }}>
            {skips} capability area{skips === 1 ? "" : "s"} marked skip, {reqs} marked required. Skipped phases stay available if you want them.
          </p>
          <div style={{ display: "grid", gap: 12, marginBottom: 26 }}>
            {caps.map(([name, v]) => {
              const rec = v >= 80 ? "Skip" : v < 55 ? "Required" : "Recommended";
              const color = v >= 80 ? "var(--ok)" : v < 55 ? "var(--bad)" : "var(--warn)";
              return (
                <div key={name}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 5 }}>
                    <span>{name}</span>
                    <span style={{ color, fontWeight: 500 }}>
                      {v}% · {rec}
                    </span>
                  </div>
                  <ProgressBar pct={v} color={color} />
                </div>
              );
            })}
          </div>
          <button className="btn btn-primary" style={{ width: "100%", justifyContent: "center" }} onClick={() => nav("/app/home")}>
            Enter Aritra →
          </button>
        </div>
      </div>
    );
  }

  const q = questions[idx];
  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
      <div className="card card-pad scale-in" style={{ width: 620, maxWidth: "100%" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
          <div style={{ fontSize: 11, letterSpacing: ".1em", textTransform: "uppercase", color: "var(--ink3)" }}>
            PM Capability Diagnostic · {idx + 1} of {questions.length}
          </div>
          <button
            className="btn btn-ghost"
            style={{ padding: "6px 10px", fontSize: 11.5 }}
            onClick={() => nav("/app/home")}
          >
            Skip for now
          </button>
        </div>
        <div className="bar-track" style={{ marginBottom: 22 }}>
          <div className="bar-fill" style={{ width: `${Math.round((idx / questions.length) * 100)}%` }} />
        </div>
        <div style={{ fontSize: 11.5, color: "var(--acc)", marginBottom: 8 }}>{q.cat}</div>
        <h3 style={{ fontSize: 19, lineHeight: 1.4, marginBottom: 20 }}>{q.q}</h3>
        <div style={{ display: "grid", gap: 10 }}>
          {q.opts.map((opt, i) => (
            <button
              key={i}
              className="opt-btn"
              disabled={submitting}
              style={{ border: "1.5px solid var(--line)" }}
              onClick={() => pick(i)}
            >
              <span className="mono" style={{ color: "var(--ink3)", marginRight: 10 }}>
                {"ABCD"[i]}
              </span>
              {opt}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
