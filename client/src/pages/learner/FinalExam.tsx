import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../../api";
import { Spinner } from "../../components/ui";

type Q = { cat: string; q: string; opts: string[] };

export function FinalExam() {
  const nav = useNavigate();
  const [questions, setQuestions] = useState<Q[]>([]);
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [flags, setFlags] = useState<Record<number, boolean>>({});
  const [time, setTime] = useState(3600);
  const [result, setResult] = useState<{ score: number; total: number; passed: boolean; topics: any[] } | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    api.get<{ questions: Q[] }>("/learner/exam/final/questions").then((d) => setQuestions(d.questions));
    timerRef.current = window.setInterval(() => setTime((t) => (t > 0 ? t - 1 : 0)), 1000);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  async function submit() {
    if (timerRef.current) clearInterval(timerRef.current);
    const r = await api.post<{ score: number; total: number; passed: boolean; topics: any[] }>("/learner/exam/final", { answers, flags });
    setResult(r);
  }

  if (!questions.length) return <Spinner />;

  if (result) {
    return (
      <div className="fade-in" style={{ maxWidth: 700 }}>
        <div className="card card-pad" style={{ textAlign: "center", marginBottom: 20 }}>
          <span className="pill" style={{ background: result.passed ? "var(--okSoft)" : "var(--badSoft)", color: result.passed ? "var(--ok)" : "var(--bad)", marginBottom: 10 }}>
            {result.passed ? "PASSED" : "NOT YET PASSED"}
          </span>
          <div style={{ fontSize: 40, fontWeight: 600, margin: "10px 0" }}>{Math.round((result.score / result.total) * 100)}%</div>
          <div style={{ fontSize: 13, color: "var(--ink2)" }}>
            {result.score} of {result.total} correct
          </div>
        </div>
        <div className="card card-pad">
          <div style={{ fontWeight: 500, marginBottom: 12 }}>By capability area</div>
          <div style={{ display: "grid", gap: 10 }}>
            {result.topics.map((t: any) => (
              <div key={t.name}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 4 }}>
                  <span>{t.name}</span>
                  <span>{t.pct}%</span>
                </div>
                <div className="bar-track">
                  <div className="bar-fill" style={{ width: `${t.pct}%`, background: t.pct >= 70 ? "var(--ok)" : t.pct >= 50 ? "var(--warn)" : "var(--bad)" }} />
                </div>
              </div>
            ))}
          </div>
        </div>
        <button className="btn btn-primary" style={{ marginTop: 20 }} onClick={() => nav("/app/assessments")}>
          Done
        </button>
      </div>
    );
  }

  const q = questions[idx];
  const mins = Math.floor(time / 60);
  const secs = String(time % 60).padStart(2, "0");

  return (
    <div className="fade-in" style={{ maxWidth: 780, display: "grid", gridTemplateColumns: "1fr 200px", gap: 24 }}>
      <div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <div style={{ fontSize: 11.5, color: "var(--ink3)" }}>
            Question {idx + 1} of {questions.length}
          </div>
          <div style={{ fontSize: 14, fontWeight: 600, color: time < 300 ? "var(--bad)" : "var(--ink)" }} className="mono">
            {mins}:{secs}
          </div>
        </div>
        <div style={{ fontSize: 11.5, color: "var(--acc)", marginBottom: 8 }}>{q.cat}</div>
        <h3 style={{ fontSize: 18, lineHeight: 1.4, marginBottom: 18 }}>{q.q}</h3>
        <div style={{ display: "grid", gap: 8, marginBottom: 20 }}>
          {q.opts.map((opt, i) => (
            <button
              key={i}
              className="opt-btn"
              style={{ border: answers[idx] === i ? "1.5px solid var(--acc)" : "1.5px solid var(--line)", background: answers[idx] === i ? "var(--accSoft)" : "var(--surface)" }}
              onClick={() => setAnswers((a) => ({ ...a, [idx]: i }))}
            >
              <span className="mono" style={{ color: "var(--ink3)", marginRight: 10 }}>
                {"ABCD"[i]}
              </span>
              {opt}
            </button>
          ))}
        </div>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <button className="btn btn-ghost" onClick={() => setIdx((i) => Math.max(0, i - 1))} disabled={idx === 0}>
            ← Previous
          </button>
          <button
            className="btn btn-ghost"
            style={flags[idx] ? { borderColor: "var(--warn)", color: "var(--warn)", background: "var(--warnSoft)" } : {}}
            onClick={() => setFlags((f) => ({ ...f, [idx]: !f[idx] }))}
          >
            {flags[idx] ? "Marked for review" : "Mark for review"}
          </button>
          <button className="btn btn-primary" onClick={() => (idx + 1 >= questions.length ? submit() : setIdx(idx + 1))}>
            {idx + 1 >= questions.length ? "Submit assessment" : "Next →"}
          </button>
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 6, alignContent: "start" }}>
        {questions.map((_, i) => (
          <button
            key={i}
            onClick={() => setIdx(i)}
            style={{
              aspectRatio: "1",
              borderRadius: 8,
              fontSize: 11,
              border: "1px solid var(--line)",
              background: i === idx ? "var(--acc)" : flags[i] ? "var(--warnSoft)" : answers[i] !== undefined ? "var(--sunk)" : "var(--surface)",
              color: i === idx ? "var(--accInk)" : flags[i] ? "var(--warn)" : "var(--ink)",
            }}
          >
            {i + 1}
          </button>
        ))}
      </div>
    </div>
  );
}
