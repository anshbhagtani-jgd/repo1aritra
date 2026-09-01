import { useEffect, useState } from "react";
import { api } from "../../api";
import { EmptyState, ProgressBar, Spinner } from "../../components/ui";

const RISK_STYLE: Record<string, [string, string]> = {
  Complete: ["var(--okSoft)", "var(--ok)"],
  "On track": ["var(--sunk)", "var(--ink2)"],
  "At risk": ["var(--warnSoft)", "var(--warn)"],
  Stalled: ["var(--badSoft)", "var(--bad)"],
  "Not started": ["var(--sunk)", "var(--ink3)"],
};

export function Learners() {
  const [learners, setLearners] = useState<any[] | null>(null);
  const [detail, setDetail] = useState<any>(null);

  useEffect(() => {
    api.get<{ learners: any[] }>("/leadership/learners").then((d) => setLearners(d.learners));
  }, []);

  async function open(id: number) {
    const d = await api.get(`/leadership/learners/${id}`);
    setDetail(d);
  }

  if (!learners) return <Spinner />;

  return (
    <div className="fade-in" style={{ maxWidth: 1100 }}>
      <h1 style={{ fontSize: 26, marginBottom: 22 }}>Learner Progress</h1>

      {learners.length === 0 ? (
        <EmptyState title="No learners yet." note="Learner accounts will appear here once people sign up." />
      ) : (
        <div style={{ display: "grid", gap: 8 }}>
          {learners.map((l) => {
            const style = RISK_STYLE[l.risk] || RISK_STYLE["On track"];
            return (
              <button key={l.id} className="card card-pad" style={{ display: "flex", alignItems: "center", gap: 16, textAlign: "left" }} onClick={() => open(l.id)}>
                <div
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: "50%",
                    background: "var(--accSoft)",
                    color: "var(--acc)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 13,
                    fontWeight: 600,
                    flexShrink: 0,
                  }}
                >
                  {l.name.split(" ").map((x: string) => x[0]).join("").slice(0, 2)}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 14, fontWeight: 500 }}>{l.name}</div>
                  <div style={{ fontSize: 11.5, color: "var(--ink3)" }}>{l.cohort}</div>
                </div>
                <div style={{ width: 140 }}>
                  <ProgressBar pct={l.overallPct} />
                </div>
                <div style={{ width: 50, fontSize: 12.5, textAlign: "right" }}>{l.overallPct}%</div>
                <div style={{ width: 60, fontSize: 12.5, textAlign: "right", color: "var(--ink3)" }}>{l.diagPct !== null ? `${l.diagPct}%` : "—"}</div>
                <div style={{ width: 60, fontSize: 12.5, textAlign: "right", color: "var(--ink3)" }}>{l.finalPct !== null ? `${l.finalPct}%` : "Pending"}</div>
                <span className="pill" style={{ background: style[0], color: style[1] }}>
                  {l.risk}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {detail && (
        <div onClick={() => setDetail(null)} style={{ position: "fixed", inset: 0, background: "oklch(0 0 0 / .4)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 900, padding: 24 }}>
          <div className="card card-pad scale-in" style={{ width: 560, maxWidth: "100%", maxHeight: "85vh", overflowY: "auto" }} onClick={(e) => e.stopPropagation()}>
            <div style={{ fontSize: 20, fontWeight: 600, marginBottom: 4 }}>{detail.user.name}</div>
            <div style={{ fontSize: 12.5, color: "var(--ink3)", marginBottom: 18 }}>
              {detail.user.email} · {detail.cohortMeta?.label}
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginBottom: 20 }}>
              <MiniStat label="Overall" value={`${detail.overall.pct}%`} />
              <MiniStat label="Diagnostic" value={detail.diagnostic ? "Taken" : "Not taken"} />
              <MiniStat label="Final" value={detail.finalExam ? `${Math.round((detail.finalExam.score / detail.finalExam.total) * 100)}%` : "Pending"} />
            </div>
            <div style={{ fontWeight: 500, marginBottom: 10 }}>Progress by phase</div>
            <div style={{ display: "grid", gap: 8 }}>
              {detail.weeks.map((w: any) => (
                <div key={w.n}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12.5, marginBottom: 4 }}>
                    <span>
                      Phase {w.n} · {w.title}
                    </span>
                    <span>{w.pct}%</span>
                  </div>
                  <ProgressBar pct={w.pct} />
                </div>
              ))}
            </div>
            <button className="btn btn-ghost" style={{ marginTop: 18, width: "100%", justifyContent: "center" }} onClick={() => setDetail(null)}>
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function MiniStat({ label, value }: { label: string; value: string | number }) {
  return (
    <div style={{ background: "var(--sunk)", borderRadius: 10, padding: "10px 12px", textAlign: "center" }}>
      <div style={{ fontSize: 16, fontWeight: 600 }}>{value}</div>
      <div style={{ fontSize: 10.5, color: "var(--ink3)" }}>{label}</div>
    </div>
  );
}
