import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { api } from "../../api";
import { Spinner } from "../../components/ui";

export function WeeklyTest() {
  const { id } = useParams();
  const nav = useNavigate();
  const [test, setTest] = useState<any>(null);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [result, setResult] = useState<{ score: number; total: number } | null>(null);

  useEffect(() => {
    api.get(`/learner/weekly/${id}`).then((d) => setTest(d.test));
  }, [id]);

  if (!test) return <Spinner />;

  async function submit() {
    const r = await api.post<{ score: number; total: number }>(`/learner/weekly/${id}`, { answers });
    setResult(r);
  }

  return (
    <div className="fade-in" style={{ maxWidth: 720 }}>
      <button className="btn btn-ghost" style={{ marginBottom: 16, padding: "6px 12px", fontSize: 12.5 }} onClick={() => nav("/app/assessments")}>
        ← Back to assessments
      </button>
      <div style={{ fontSize: 11.5, color: "var(--ink3)" }}>
        Week {test.week} · Phase {test.phase}
      </div>
      <h1 style={{ fontSize: 24, marginBottom: 22 }}>{test.title} — weekly test</h1>

      {result ? (
        <div className="card card-pad" style={{ textAlign: "center" }}>
          <div style={{ fontSize: 32, fontWeight: 600, color: result.score / result.total >= 0.7 ? "var(--ok)" : "var(--warn)" }}>
            {result.score} / {result.total}
          </div>
          <div style={{ fontSize: 13, color: "var(--ink2)", marginTop: 6 }}>
            {result.score / result.total >= 0.7 ? "Passed." : "Below pass mark — review the phase and retry."}
          </div>
          <button className="btn btn-primary" style={{ marginTop: 20 }} onClick={() => nav("/app/assessments")}>
            Done
          </button>
        </div>
      ) : (
        <>
          {test.questions.map((q: any, i: number) => (
            <div key={i} className="card card-pad" style={{ marginBottom: 12 }}>
              <div style={{ fontSize: 13.5, fontWeight: 500, marginBottom: 10 }}>
                {i + 1}. {q.q}
              </div>
              <div style={{ display: "grid", gap: 8 }}>
                {q.opts.map((opt: string, j: number) => (
                  <button
                    key={j}
                    className="opt-btn"
                    style={{ border: answers[i] === j ? "1.5px solid var(--acc)" : "1.5px solid var(--line)", background: answers[i] === j ? "var(--accSoft)" : "var(--surface)" }}
                    onClick={() => setAnswers((a) => ({ ...a, [i]: j }))}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          ))}
          <button className="btn btn-primary" onClick={submit} disabled={Object.keys(answers).length < test.questions.length}>
            Submit test
          </button>
        </>
      )}
    </div>
  );
}
