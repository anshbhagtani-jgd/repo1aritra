import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../../api";
import { EmptyState, ProgressBar, Spinner } from "../../components/ui";

export function Overview() {
  const nav = useNavigate();
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    api.get("/leadership/overview").then(setData);
  }, []);

  if (!data) return <Spinner />;
  const { kpis, personaRows, gapRows, atRisk } = data;

  return (
    <div className="fade-in" style={{ maxWidth: 1100 }}>
      <h1 style={{ fontSize: 26, marginBottom: 22 }}>Program Dashboard</h1>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14, marginBottom: 26 }}>
        {[
          { label: "Total learners", value: kpis.totalLearners, note: `${kpis.active14} active in 14 days` },
          { label: "Active", value: `${kpis.activePct}%`, note: "of learners" },
          { label: "Completion", value: `${kpis.completionPct}%`, note: "avg across cohort" },
          { label: "Avg final score", value: kpis.avgScore !== null ? `${kpis.avgScore}%` : "—", note: "pass mark 70%" },
          { label: "Templates live", value: `${kpis.templatesLive} / ${kpis.templatesTotal}`, note: "register publication in progress" },
          { label: "At risk", value: kpis.atRiskCount, note: "no activity / low progress" },
        ].map((k) => (
          <div key={k.label} className="card card-pad">
            <div style={{ fontSize: 22, fontWeight: 600 }}>{k.value}</div>
            <div style={{ fontSize: 12, color: "var(--ink2)", marginTop: 4 }}>{k.label}</div>
            <div style={{ fontSize: 10.5, color: "var(--ink3)" }}>{k.note}</div>
          </div>
        ))}
      </div>

      {kpis.totalLearners === 0 ? (
        <EmptyState title="No learners have signed up yet." note="Once learners create accounts and start their plan, program metrics will populate here." />
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
          <div className="card card-pad">
            <div style={{ fontWeight: 500, marginBottom: 14 }}>By cohort</div>
            <div style={{ display: "grid", gap: 12 }}>
              {personaRows.map((p: any) => (
                <div key={p.cohort}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 5 }}>
                    <span>
                      {p.label} <span style={{ color: "var(--ink3)" }}>({p.n})</span>
                    </span>
                    <span>{p.completion}%</span>
                  </div>
                  <ProgressBar pct={p.completion} />
                </div>
              ))}
            </div>
          </div>

          <div className="card card-pad">
            <div style={{ fontWeight: 500, marginBottom: 14 }}>Capability gaps (diagnostic avg)</div>
            <div style={{ display: "grid", gap: 12 }}>
              {gapRows.map((g: any) => (
                <div key={g.name}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 5 }}>
                    <span>{g.name}</span>
                    <span>{g.n ? `${g.pct}%` : "no data"}</span>
                  </div>
                  <ProgressBar pct={g.pct} color={g.pct < 65 ? "var(--bad)" : g.pct < 80 ? "var(--warn)" : "var(--ok)"} />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {atRisk.length > 0 && (
        <div className="card card-pad" style={{ marginTop: 20 }}>
          <div style={{ fontWeight: 500, marginBottom: 14 }}>Needs attention</div>
          <div style={{ display: "grid", gap: 8 }}>
            {atRisk.map((l: any) => (
              <button
                key={l.id}
                onClick={() => nav("/app/learners")}
                style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 12px", borderRadius: 9, border: "1px solid var(--line)", textAlign: "left" }}
              >
                <div>
                  <div style={{ fontSize: 13.5 }}>{l.name}</div>
                  <div style={{ fontSize: 11.5, color: "var(--ink3)" }}>{l.action}</div>
                </div>
                <span className="pill" style={{ background: l.risk === "Stalled" ? "var(--badSoft)" : "var(--warnSoft)", color: l.risk === "Stalled" ? "var(--bad)" : "var(--warn)" }}>
                  {l.risk}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
