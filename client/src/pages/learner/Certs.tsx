import { useEffect, useState } from "react";
import { api } from "../../api";
import { Spinner } from "../../components/ui";
import { useAuth } from "../../context/AuthContext";

const COHORTS = [
  ["fresher", "Fresher"],
  ["mid", "Mid (5+)"],
  ["existing", "Existing PM"],
  ["senior", "Senior (10+)"],
];

const LEVEL_STYLE: Record<string, [string, string]> = {
  Mandatory: ["var(--accSoft)", "var(--acc)"],
  Recommended: ["var(--warnSoft)", "var(--warn)"],
  Optional: ["var(--sunk)", "var(--ink2)"],
  "Not Applicable": ["transparent", "var(--ink3)"],
};

export function Certs() {
  const { user } = useAuth();
  const [cohort, setCohort] = useState(user?.cohort || "fresher");
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    setData(null);
    api.get(`/learner/certifications?cohort=${cohort}`).then(setData);
  }, [cohort]);

  return (
    <div className="fade-in" style={{ maxWidth: 1000 }}>
      <h1 style={{ fontSize: 26, marginBottom: 18 }}>Certifications</h1>

      <div style={{ display: "flex", gap: 8, marginBottom: 22 }}>
        {COHORTS.map(([k, label]) => (
          <button
            key={k}
            className="tag-btn"
            style={cohort === k ? { background: "var(--ink)", color: "var(--bg)", borderColor: "var(--ink)" } : {}}
            onClick={() => setCohort(k)}
          >
            {label}
          </button>
        ))}
      </div>

      {!data ? (
        <Spinner />
      ) : (
        <>
          {data.track && (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14, marginBottom: 20 }}>
              {[
                ["Immediate — 0–3 months", data.track.immediate],
                ["Next — 3–12 months", data.track.next],
                ["Aspirational — 12 months+", data.track.aspirational],
              ].map(([label, v]) => (
                <div key={label} className="card card-pad">
                  <div style={{ fontSize: 11.5, color: "var(--ink3)", marginBottom: 8, textTransform: "uppercase", letterSpacing: ".06em" }}>{label}</div>
                  <div style={{ fontSize: 13, lineHeight: 1.5 }}>{v}</div>
                </div>
              ))}
            </div>
          )}
          {data.track?.principle && (
            <div className="card card-pad" style={{ marginBottom: 20, background: "var(--sunk)", fontSize: 13, color: "var(--ink2)" }}>
              {data.track.principle}
            </div>
          )}

          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: 26 }}>
            {[
              ["Mandatory", data.counts.mandatory],
              ["Recommended", data.counts.recommended],
              ["Optional", data.counts.optional],
              ["Certified to date", 0],
            ].map(([label, v]) => (
              <div key={label as string} className="card card-pad" style={{ textAlign: "center" }}>
                <div style={{ fontSize: 22, fontWeight: 600 }}>{v}</div>
                <div style={{ fontSize: 11.5, color: "var(--ink3)", marginTop: 4 }}>{label}</div>
              </div>
            ))}
          </div>

          <div style={{ display: "grid", gap: 8 }}>
            {data.certifications.map((c: any) => {
              const style = LEVEL_STYLE[c.level] || LEVEL_STYLE["Not Applicable"];
              return (
                <div key={c.no} className="card card-pad" style={{ opacity: c.level === "Not Applicable" ? 0.5 : 1 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
                    <div>
                      <div style={{ fontSize: 11, color: "var(--ink3)", marginBottom: 4 }}>{c.category?.replace(/^[A-G]\.\s*/, "")}</div>
                      <div style={{ fontSize: 14.5, fontWeight: 500 }}>{c.name}</div>
                      <div style={{ fontSize: 12, color: "var(--ink2)", marginTop: 4 }}>{c.why}</div>
                      <div style={{ fontSize: 11.5, color: "var(--ink3)", marginTop: 8, display: "flex", gap: 14 }}>
                        <span>Effort: {c.effort}</span>
                        <span>Cost: {c.cost}</span>
                        <span>Window: {c.window_text}</span>
                      </div>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 8 }}>
                      <span className="pill" style={{ background: style[0], color: style[1] }}>
                        {c.level}
                      </span>
                      {c.url && (
                        <a href={c.url} target="_blank" rel="noreferrer" style={{ fontSize: 11.5 }}>
                          Live link →
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
