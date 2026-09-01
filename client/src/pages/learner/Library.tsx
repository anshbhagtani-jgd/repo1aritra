import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../../api";
import { Spinner, StatusBadge } from "../../components/ui";

export function Library() {
  const nav = useNavigate();
  const [phase, setPhase] = useState("All");
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    setData(null);
    api.get(`/learner/library?phase=${encodeURIComponent(phase)}`).then(setData);
  }, [phase]);

  return (
    <div className="fade-in" style={{ maxWidth: 1000 }}>
      <h1 style={{ fontSize: 26, marginBottom: 18 }}>Artifact Library</h1>

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 20 }}>
        <button className="tag-btn" style={phase === "All" ? { background: "var(--ink)", color: "var(--bg)", borderColor: "var(--ink)" } : {}} onClick={() => setPhase("All")}>
          All phases
        </button>
        {data?.phases.map((p: any) => (
          <button
            key={p.n}
            className="tag-btn"
            style={phase === String(p.n) ? { background: "var(--ink)", color: "var(--bg)", borderColor: "var(--ink)" } : {}}
            onClick={() => setPhase(String(p.n))}
          >
            {p.title}
          </button>
        ))}
      </div>

      {!data ? (
        <Spinner />
      ) : (
        <div style={{ display: "grid", gap: 8 }}>
          {data.items.map((it: any) => (
            <button
              key={it.artNo}
              onClick={() => (it.moduleId ? nav(`/app/module/${it.moduleId}`) : nav(`/app/toolkit`))}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "13px 16px",
                borderRadius: 11,
                border: "1px solid var(--line)",
                background: "var(--surface)",
                textAlign: "left",
              }}
            >
              <div>
                <div style={{ fontSize: 11.5, color: "var(--ink3)", marginBottom: 3 }}>
                  Phase {it.phase} · {it.diff}
                </div>
                <div style={{ fontSize: 14 }}>{it.title}</div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <span style={{ fontSize: 11.5, color: "var(--ink3)" }}>{it.dur}</span>
                <StatusBadge status={it.status} />
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
