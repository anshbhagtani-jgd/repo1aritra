import { useEffect, useState } from "react";
import { api } from "../../api";
import { ReqBadge, Spinner } from "../../components/ui";

const RECIPE_EXAMPLES = [
  "I just won a new project and need to start execution",
  "My project is slipping",
  "We received an RFP",
  "We go live next month",
  "The project is closing",
];

export function Toolkit() {
  const [phase, setPhase] = useState("All");
  const [data, setData] = useState<any>(null);
  const [open, setOpen] = useState<any>(null);
  const [situation, setSituation] = useState("");
  const [recipe, setRecipe] = useState<any>(null);

  useEffect(() => {
    setData(null);
    api.get(`/learner/toolkit?phase=${encodeURIComponent(phase)}`).then(setData);
  }, [phase]);

  async function runRecipe(text?: string) {
    const q = text ?? situation;
    if (!q.trim()) return;
    setSituation(q);
    const r = await api.post("/learner/toolkit/recipe", { situation: q });
    setRecipe(r.recipe);
  }

  return (
    <div className="fade-in" style={{ maxWidth: 1000 }}>
      <h1 style={{ fontSize: 26, marginBottom: 6 }}>PM Toolkit</h1>
      <p style={{ fontSize: 13.5, color: "var(--ink2)", marginBottom: 22 }}>The 75-artifact Celebal register, across 11 delivery phases.</p>

      <div className="card card-pad" style={{ marginBottom: 26 }}>
        <div style={{ fontWeight: 500, marginBottom: 4 }}>Which template do I need?</div>
        <div style={{ fontSize: 13, color: "var(--ink2)", marginBottom: 12 }}>Describe your situation in a sentence.</div>
        <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
          <input
            className="input"
            value={situation}
            onChange={(e) => setSituation(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && runRecipe()}
            placeholder="e.g. My project is slipping and the client is escalating"
          />
          <button className="btn btn-primary" onClick={() => runRecipe()}>
            Find →
          </button>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {RECIPE_EXAMPLES.map((t) => (
            <button key={t} className="tag-btn" onClick={() => runRecipe(t)}>
              {t}
            </button>
          ))}
        </div>
        {recipe && (
          <div style={{ marginTop: 18, paddingTop: 18, borderTop: "1px solid var(--line)" }}>
            <div style={{ fontWeight: 500, marginBottom: 10 }}>{recipe.title}</div>
            <div style={{ display: "grid", gap: 8 }}>
              {recipe.items.map((it: any, i: number) => (
                <div key={it.n} style={{ display: "flex", gap: 12, padding: "10px 12px", borderRadius: 9, background: "var(--sunk)" }}>
                  <span className="mono" style={{ color: "var(--ink3)", fontSize: 11 }}>
                    0{i + 1}
                  </span>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 500 }}>{it.n}</div>
                    <div style={{ fontSize: 12, color: "var(--ink2)" }}>{it.w}</div>
                    <div style={{ fontSize: 11, color: "var(--ink3)", marginTop: 2 }}>{it.when}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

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
            {p.title.length > 24 ? p.title.slice(0, 24) + "…" : p.title}
          </button>
        ))}
      </div>

      {!data ? (
        <Spinner />
      ) : (
        <div style={{ display: "grid", gap: 10 }}>
          {data.items.map((a: any) => (
            <button key={a.no} className="card card-pad" style={{ textAlign: "left" }} onClick={() => setOpen(a)}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                <div style={{ fontSize: 11.5, color: "var(--ink3)" }}>
                  Phase {a.phase} · {a.phaseTitle}
                </div>
                <span className="pill" style={{ background: a.live ? "var(--okSoft)" : "var(--warnSoft)", color: a.live ? "var(--ok)" : "var(--warn)" }}>
                  {a.live ? "LIVE" : "PENDING"}
                </span>
              </div>
              <div style={{ fontSize: 14.5, fontWeight: 500, marginBottom: 6 }}>{a.name}</div>
              <div style={{ fontSize: 12.5, color: "var(--ink2)", lineHeight: 1.5 }}>{a.desc?.slice(0, 190)}{a.desc?.length > 190 ? "…" : ""}</div>
              <div style={{ marginTop: 8 }}>
                <ReqBadge req={a.req} />
              </div>
            </button>
          ))}
        </div>
      )}

      {open && (
        <div
          onClick={() => setOpen(null)}
          style={{ position: "fixed", inset: 0, background: "oklch(0 0 0 / .4)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 900, padding: 24 }}
        >
          <div className="card card-pad scale-in" style={{ width: 560, maxWidth: "100%", maxHeight: "85vh", overflowY: "auto" }} onClick={(e) => e.stopPropagation()}>
            <div style={{ fontSize: 11.5, color: "var(--ink3)", marginBottom: 6 }}>Register #{open.no}</div>
            <h3 style={{ fontSize: 19, marginBottom: 10 }}>{open.name}</h3>
            <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
              <ReqBadge req={open.req} />
              <span className="pill" style={{ background: "var(--sunk)" }}>{open.freq || "As required"}</span>
            </div>
            <div style={{ fontSize: 13.5, lineHeight: 1.6, color: "var(--ink2)", marginBottom: 14 }}>{open.desc}</div>
            {open.remark && (
              <div style={{ fontSize: 12.5, color: "var(--ink3)", padding: "10px 12px", background: "var(--sunk)", borderRadius: 9 }}>
                PMO remark: {open.remark}
              </div>
            )}
            <button className="btn btn-ghost" style={{ marginTop: 16, width: "100%", justifyContent: "center" }} onClick={() => setOpen(null)}>
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
