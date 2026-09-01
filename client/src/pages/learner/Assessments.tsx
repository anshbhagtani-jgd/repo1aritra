import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../../api";
import { Spinner } from "../../components/ui";

export function Assessments() {
  const nav = useNavigate();
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    api.get("/learner/assessments").then(setData);
  }, []);

  if (!data) return <Spinner />;

  return (
    <div className="fade-in" style={{ maxWidth: 900 }}>
      <h1 style={{ fontSize: 26, marginBottom: 22 }}>Assessments</h1>

      <div style={{ display: "grid", gap: 14, marginBottom: 30 }}>
        <div className="card card-pad">
          <div style={{ fontSize: 11, letterSpacing: ".08em", textTransform: "uppercase", color: "var(--ink3)", marginBottom: 6 }}>Before learning</div>
          <div style={{ fontSize: 17, fontWeight: 600, marginBottom: 6 }}>PM Capability Diagnostic</div>
          <p style={{ fontSize: 13, color: "var(--ink2)", marginBottom: 14 }}>Eight scenario questions across six capability areas. Determines which phases you can skip.</p>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span className="pill" style={{ background: data.diagnosticTaken ? "var(--okSoft)" : "var(--sunk)", color: data.diagnosticTaken ? "var(--ok)" : "var(--ink2)" }}>
              {data.diagnosticTaken ? "Completed" : "Not taken"}
            </span>
            <button className="btn btn-sunk" onClick={() => nav("/diagnostic")}>
              {data.diagnosticTaken ? "Retake diagnostic" : "Take diagnostic →"}
            </button>
          </div>
        </div>

        <div className="card card-pad">
          <div style={{ fontSize: 11, letterSpacing: ".08em", textTransform: "uppercase", color: "var(--ink3)", marginBottom: 6 }}>During learning</div>
          <div style={{ fontSize: 17, fontWeight: 600, marginBottom: 6 }}>Artifact Quick Checks</div>
          <p style={{ fontSize: 13, color: "var(--ink2)", marginBottom: 14 }}>A short check at the end of each artifact. Immediate score, retry freely.</p>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span className="pill" style={{ background: "var(--accSoft)", color: "var(--acc)" }}>
              {data.quickChecks.count} taken{data.quickChecks.avgPct !== null ? ` · avg ${data.quickChecks.avgPct}%` : ""}
            </span>
            <button className="btn btn-sunk" onClick={() => nav("/app/path")}>
              Go to current artifact →
            </button>
          </div>
        </div>

        <div className="card card-pad">
          <div style={{ fontSize: 11, letterSpacing: ".08em", textTransform: "uppercase", color: "var(--ink3)", marginBottom: 6 }}>Final phase</div>
          <div style={{ fontSize: 17, fontWeight: 600, marginBottom: 6 }}>Final Assessment</div>
          <p style={{ fontSize: 13, color: "var(--ink2)", marginBottom: 14 }}>
            {data.finalQuestionCount} sample questions · 60 min. Results are shared with your reporting manager and program leadership.
          </p>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span className="pill" style={{ background: data.finalExam ? "var(--okSoft)" : "var(--warnSoft)", color: data.finalExam ? "var(--ok)" : "var(--warn)" }}>
              {data.finalExam ? `Completed · ${Math.round((data.finalExam.score / data.finalExam.total) * 100)}%` : "Available"}
            </span>
            <button className="btn btn-primary" onClick={() => nav("/app/assessments/final")}>
              {data.finalExam ? "Retake assessment" : "Start final assessment →"}
            </button>
          </div>
        </div>
      </div>

      <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 12 }}>Weekly tests by phase</div>
      <div style={{ display: "grid", gap: 8 }}>
        {data.weekly.map((w: any) => (
          <div key={w.id} className="card card-pad" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <div style={{ fontSize: 11.5, color: "var(--ink3)" }}>Week {w.week} · Phase {w.phase}</div>
              <div style={{ fontSize: 14 }}>{w.title}</div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              {w.status === "passed" && (
                <span className="pill" style={{ background: "var(--okSoft)", color: "var(--ok)" }}>
                  {w.score}/{w.total}
                </span>
              )}
              <button className="btn btn-sunk" onClick={() => nav(`/app/assessments/weekly/${w.id}`)}>
                {w.status === "passed" ? "Retake" : "Start"} →
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
