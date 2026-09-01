import { useEffect, useState } from "react";
import { api } from "../../api";
import { ProgressBar, Spinner } from "../../components/ui";

export function Progress() {
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    api.get("/learner/progress").then(setData);
  }, []);

  if (!data) return <Spinner />;

  const caps = Object.entries(data.caps as Record<string, number>);

  return (
    <div className="fade-in" style={{ maxWidth: 1000 }}>
      <h1 style={{ fontSize: 26, marginBottom: 22 }}>My Progress</h1>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 12, marginBottom: 26 }}>
        {[
          { label: "Overall", value: `${data.overall.pct}%`, note: `${data.overall.done} of ${data.overall.total} items` },
          { label: "Quick checks", value: data.quickChecks.count, note: data.quickChecks.avgPct !== null ? `avg ${data.quickChecks.avgPct}%` : "none yet" },
          { label: "Diagnostic", value: data.diagnosticTaken ? "Taken" : "—", note: data.diagnosticTaken ? "taken" : "not taken" },
          {
            label: "Final",
            value: data.finalExam ? `${Math.round((data.finalExam.score / data.finalExam.total) * 100)}%` : "Pending",
            note: "final phase",
          },
          { label: "Phases", value: data.weekBars.length, note: data.cohortMeta?.meta || "" },
        ].map((k) => (
          <div key={k.label} className="card card-pad" style={{ textAlign: "center" }}>
            <div style={{ fontSize: 20, fontWeight: 600 }}>{k.value}</div>
            <div style={{ fontSize: 11, color: "var(--ink3)", marginTop: 4 }}>{k.label}</div>
            <div style={{ fontSize: 10.5, color: "var(--ink3)" }}>{k.note}</div>
          </div>
        ))}
      </div>

      <div className="card card-pad" style={{ marginBottom: 20 }}>
        <div style={{ fontWeight: 500, marginBottom: 14 }}>Capability scores</div>
        <div style={{ display: "grid", gap: 12 }}>
          {caps.map(([name, v]) => (
            <div key={name}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 5 }}>
                <span>{name}</span>
                <span>{v}%</span>
              </div>
              <ProgressBar pct={v} color={v >= 80 ? "var(--ok)" : v < 55 ? "var(--bad)" : "var(--warn)"} />
            </div>
          ))}
        </div>
      </div>

      <div className="card card-pad">
        <div style={{ fontWeight: 500, marginBottom: 14 }}>Progress by phase</div>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 8, height: 120 }}>
          {data.weekBars.map((w: any) => (
            <div key={w.n} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-end", height: "100%" }}>
              <div style={{ width: "100%", height: `${Math.max(6, w.pct)}%`, background: w.pct > 0 ? "var(--acc)" : "var(--sunk)", borderRadius: 4 }} />
              <div style={{ fontSize: 10, color: "var(--ink3)", marginTop: 6 }}>P{w.n}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
