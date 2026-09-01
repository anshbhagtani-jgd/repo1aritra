import { useEffect, useState } from "react";
import { api } from "../../api";
import { EmptyState, Spinner } from "../../components/ui";

const COHORT_LABEL: Record<string, string> = { fresher: "Fresher", mid: "Mid (5+)", existing: "Existing", senior: "Senior (10+)" };

export function Analytics() {
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    api.get("/leadership/analytics").then(setData);
  }, []);

  if (!data) return <Spinner />;

  if (data.totalAttempts === 0) {
    return (
      <div className="fade-in" style={{ maxWidth: 900 }}>
        <h1 style={{ fontSize: 26, marginBottom: 22 }}>Assessment Analytics</h1>
        <EmptyState title="No final assessments taken yet." note="Score distribution and topic analysis will populate once learners complete the final assessment." />
      </div>
    );
  }

  const maxN = Math.max(1, ...data.distBars.map((b: any) => b.n));

  return (
    <div className="fade-in" style={{ maxWidth: 1000 }}>
      <h1 style={{ fontSize: 26, marginBottom: 22 }}>Assessment Analytics</h1>

      <div className="card card-pad" style={{ marginBottom: 20 }}>
        <div style={{ fontWeight: 500, marginBottom: 14 }}>Final assessment score distribution</div>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 12, height: 140 }}>
          {data.distBars.map((b: any) => (
            <div key={b.label} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-end", height: "100%" }}>
              <div style={{ fontSize: 11, color: "var(--ink3)", marginBottom: 4 }}>{b.n}</div>
              <div
                style={{
                  width: "100%",
                  height: `${Math.max(4, (b.n / maxN) * 100)}%`,
                  background: b.label === "<50" || b.label === "50-59" ? "var(--bad)" : "var(--acc)",
                  borderRadius: 4,
                }}
              />
              <div style={{ fontSize: 10.5, color: "var(--ink3)", marginTop: 6 }}>{b.label}</div>
            </div>
          ))}
        </div>
      </div>

      {data.missed.length > 0 && (
        <div className="card card-pad" style={{ marginBottom: 20 }}>
          <div style={{ fontWeight: 500, marginBottom: 14 }}>Most-missed questions</div>
          <div style={{ display: "grid", gap: 10 }}>
            {data.missed.map((m: any) => (
              <div key={m.q} style={{ display: "flex", justifyContent: "space-between", gap: 12, fontSize: 13 }}>
                <div style={{ flex: 1 }}>
                  <div>{m.q}</div>
                  <div style={{ fontSize: 11, color: "var(--ink3)" }}>{m.cat}</div>
                </div>
                <div style={{ color: "var(--bad)", fontWeight: 500 }}>{m.pct}% correct</div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="card card-pad">
        <div style={{ fontWeight: 500, marginBottom: 14 }}>Diagnostic → final delta by cohort</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
          {data.deltaCards.map((d: any) => (
            <div key={d.cohort} style={{ padding: 14, background: "var(--sunk)", borderRadius: 10, textAlign: "center" }}>
              <div style={{ fontSize: 12, color: "var(--ink3)", marginBottom: 8 }}>{COHORT_LABEL[d.cohort]}</div>
              <div style={{ fontSize: 13 }}>{d.diagAvg !== null ? `${d.diagAvg}%` : "—"} → {d.finalAvg !== null ? `${d.finalAvg}%` : "—"}</div>
              {d.delta !== null && (
                <div style={{ fontSize: 13, fontWeight: 600, color: d.delta >= 0 ? "var(--ok)" : "var(--bad)", marginTop: 4 }}>
                  {d.delta >= 0 ? "+" : ""}
                  {d.delta}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
