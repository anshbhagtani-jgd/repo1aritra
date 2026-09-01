import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../../api";
import { ProgressBar, Spinner, StatusBadge } from "../../components/ui";

const REC_STYLE: Record<string, { label: string; bg: string; fg: string }> = {
  required: { label: "Required", bg: "var(--accSoft)", fg: "var(--acc)" },
  recommended: { label: "Recommended", bg: "var(--warnSoft)", fg: "var(--warn)" },
  skip: { label: "Skipped — you know this", bg: "var(--okSoft)", fg: "var(--ok)" },
};

export function Path() {
  const nav = useNavigate();
  const [plan, setPlan] = useState<any>(null);

  useEffect(() => {
    api.get("/learner/plan").then(setPlan);
  }, []);

  if (!plan) return <Spinner />;

  return (
    <div className="fade-in" style={{ maxWidth: 900 }}>
      <h1 style={{ fontSize: 26, marginBottom: 6 }}>My Learning Path</h1>
      <p style={{ fontSize: 13.5, color: "var(--ink2)", marginBottom: 26 }}>
        {plan.cohortMeta?.label} plan
        {plan.diagnosticTaken ? ", adjusted after your diagnostic." : ", straight from the Celebal enablement workbook."}
      </p>

      <div style={{ display: "grid", gap: 14 }}>
        {plan.weeks.map((w: any) => {
          const done = w.modules.filter((m: any) => m.status === "done").length;
          const pct = w.modules.length ? Math.round((done / w.modules.length) * 100) : 0;
          const rec = REC_STYLE[w.rec || "required"];
          return (
            <div key={w.n} className="card card-pad" style={{ opacity: w.rec === "skip" ? 0.65 : 1 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
                <div>
                  <div style={{ fontSize: 11, color: "var(--ink3)", textTransform: "uppercase", letterSpacing: ".08em" }}>
                    Phase {w.n} · {w.effort || "—"}
                  </div>
                  <div style={{ fontSize: 16.5, fontWeight: 600, marginTop: 2 }}>{w.title}</div>
                </div>
                {rec && (
                  <span className="pill" style={{ background: rec.bg, color: rec.fg }}>
                    {rec.label}
                  </span>
                )}
              </div>
              <ProgressBar pct={pct} />
              <div style={{ display: "grid", gap: 6, marginTop: 14 }}>
                {w.modules.map((m: any) => (
                  <button
                    key={m.id}
                    onClick={() => nav(`/app/module/${m.id}`)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      padding: "10px 12px",
                      borderRadius: 9,
                      border: "1px solid var(--line)",
                      background: m.status === "active" ? "var(--accSoft)" : "transparent",
                      textAlign: "left",
                      fontSize: 13,
                    }}
                  >
                    <span>{m.title}</span>
                    <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <span style={{ fontSize: 11.5, color: "var(--ink3)" }}>{m.dur}</span>
                      <StatusBadge status={m.status} />
                    </span>
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
