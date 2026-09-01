import { useEffect, useState } from "react";
import { api } from "../../api";
import { Spinner } from "../../components/ui";

const COHORT_LABEL: Record<string, string> = { fresher: "Fresher", mid: "Mid (5+)", existing: "Existing", senior: "Senior (10+)" };

export function Competency() {
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    api.get("/leadership/competency").then(setData);
  }, []);

  if (!data) return <Spinner />;

  return (
    <div className="fade-in" style={{ maxWidth: 900 }}>
      <h1 style={{ fontSize: 26, marginBottom: 22 }}>Competency Insights</h1>
      <div className="card card-pad" style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead>
            <tr>
              <th style={{ textAlign: "left", padding: "8px 12px", color: "var(--ink3)", fontWeight: 500, fontSize: 11.5 }}>Capability</th>
              {data.cohorts.map((c: string) => (
                <th key={c} style={{ padding: "8px 12px", color: "var(--ink3)", fontWeight: 500, fontSize: 11.5 }}>
                  {COHORT_LABEL[c] || c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.caps.map((cap: string) => (
              <tr key={cap}>
                <td style={{ padding: "10px 12px", fontWeight: 500 }}>{cap}</td>
                {data.matrix[cap].map((v: number, i: number) => {
                  const bg = v >= 80 ? "var(--okSoft)" : v >= 60 ? "var(--warnSoft)" : v > 0 ? "var(--badSoft)" : "transparent";
                  const fg = v >= 80 ? "var(--ok)" : v >= 60 ? "var(--warn)" : v > 0 ? "var(--bad)" : "var(--ink3)";
                  return (
                    <td key={i} style={{ padding: "10px 12px", textAlign: "center", background: bg, color: fg, borderRadius: 8 }}>
                      {v > 0 ? `${v}%` : "—"}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p style={{ fontSize: 12, color: "var(--ink3)", marginTop: 12 }}>Averaged from diagnostic results by cohort. "—" means no diagnostic data yet for that cohort.</p>
    </div>
  );
}
