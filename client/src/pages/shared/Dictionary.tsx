import { useEffect, useState } from "react";
import { api } from "../../api";
import { Spinner } from "../../components/ui";

export function Dictionary() {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("All");
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    const t = setTimeout(() => {
      api.get(`/dictionary?q=${encodeURIComponent(q)}&cat=${encodeURIComponent(cat)}`).then(setData);
    }, 200);
    return () => clearTimeout(t);
  }, [q, cat]);

  return (
    <div className="fade-in" style={{ maxWidth: 900 }}>
      <h1 style={{ fontSize: 26, marginBottom: 6 }}>Data Dictionary</h1>
      <p style={{ fontSize: 13.5, color: "var(--ink2)", marginBottom: 20 }}>Every PM term used in the register — technical and plain-language definitions.</p>

      <input className="input" placeholder="Search a term…" value={q} onChange={(e) => setQ(e.target.value)} style={{ marginBottom: 14 }} />

      {data?.categories && (
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 20 }}>
          <button className="tag-btn" style={cat === "All" ? { background: "var(--ink)", color: "var(--bg)", borderColor: "var(--ink)" } : {}} onClick={() => setCat("All")}>
            All categories
          </button>
          {data.categories.map((c: string) => (
            <button key={c} className="tag-btn" style={cat === c ? { background: "var(--ink)", color: "var(--bg)", borderColor: "var(--ink)" } : {}} onClick={() => setCat(c)}>
              {c}
            </button>
          ))}
        </div>
      )}

      {!data ? (
        <Spinner />
      ) : (
        <div style={{ display: "grid", gap: 10 }}>
          {data.terms.map((t: any) => (
            <div key={t.id} className="card card-pad">
              <div style={{ display: "flex", alignItems: "baseline", gap: 10, marginBottom: 8 }}>
                <div style={{ fontSize: 16, fontWeight: 600 }}>{t.term}</div>
                {t.full_name && t.full_name !== t.term && <div style={{ fontSize: 12.5, color: "var(--ink3)" }}>{t.full_name}</div>}
                <div style={{ marginLeft: "auto", fontSize: 10.5, color: "var(--ink3)" }}>{t.category}</div>
                {t.source === "content-studio" && (
                  <span className="pill" style={{ background: "var(--accSoft)", color: "var(--acc)" }}>
                    Content Studio
                  </span>
                )}
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                <div>
                  <div style={{ fontSize: 10.5, color: "var(--ink3)", textTransform: "uppercase", letterSpacing: ".06em", marginBottom: 4 }}>Technical</div>
                  <div style={{ fontSize: 13, lineHeight: 1.5, color: "var(--ink2)" }}>{t.technical_def}</div>
                </div>
                <div>
                  <div style={{ fontSize: 10.5, color: "var(--ink3)", textTransform: "uppercase", letterSpacing: ".06em", marginBottom: 4 }}>Plain language</div>
                  <div style={{ fontSize: 13, lineHeight: 1.5, color: "var(--ink2)" }}>{t.layman_def}</div>
                </div>
              </div>
            </div>
          ))}
          {data.terms.length === 0 && <div style={{ color: "var(--ink3)", fontSize: 13, padding: 20 }}>No terms match.</div>}
        </div>
      )}
    </div>
  );
}
