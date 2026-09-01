import { useEffect, useState } from "react";
import { api } from "../../api";
import { ReqBadge, Spinner } from "../../components/ui";

export function ContentAnalytics() {
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    api.get("/leadership/content").then(setData);
  }, []);

  if (!data) return <Spinner />;

  const liveCount = data.rows.filter((r: any) => r.live).length;

  return (
    <div className="fade-in" style={{ maxWidth: 1050 }}>
      <h1 style={{ fontSize: 26, marginBottom: 6 }}>Content Analytics</h1>
      <p style={{ fontSize: 13.5, color: "var(--ink2)", marginBottom: 22 }}>
        {liveCount} of {data.rows.length} register templates carry a published live link · {data.learnerCount} learner{data.learnerCount === 1 ? "" : "s"} on the platform.
      </p>

      <div className="card card-pad" style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead>
            <tr>
              {["Artifact", "Phase", "Requirement", "Starts", "Completions", "Quiz avg", "Source"].map((h) => (
                <th key={h} style={{ textAlign: "left", padding: "8px 10px", color: "var(--ink3)", fontWeight: 500, fontSize: 11.5 }}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.rows.map((r: any) => (
              <tr key={r.no} style={{ borderTop: "1px solid var(--line)" }}>
                <td style={{ padding: "9px 10px" }}>{r.name}</td>
                <td style={{ padding: "9px 10px" }}>{r.phase}</td>
                <td style={{ padding: "9px 10px" }}>
                  <ReqBadge req={r.req} />
                </td>
                <td style={{ padding: "9px 10px" }}>{r.starts}</td>
                <td style={{ padding: "9px 10px" }}>{r.completions}</td>
                <td style={{ padding: "9px 10px" }}>{r.quizAvg !== null ? `${r.quizAvg}%` : "—"}</td>
                <td style={{ padding: "9px 10px" }}>
                  <span className="pill" style={{ background: r.live ? "var(--okSoft)" : "var(--warnSoft)", color: r.live ? "var(--ok)" : "var(--warn)" }}>
                    {r.live ? "LIVE" : "PENDING"}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
