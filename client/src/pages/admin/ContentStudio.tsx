import { useEffect, useRef, useState } from "react";
import { api, ApiError } from "../../api";

const TARGETS = [
  { k: "library", label: "Artifact Library", note: "Publishes as a study item learners can open" },
  { k: "toolkit", label: "PM Toolkit", note: "Publishes as a downloadable template entry" },
  { k: "dictionary", label: "Data Dictionary", note: "Publishes extracted terms with both definitions" },
  { k: "assessment", label: "Assessments", note: "Generates questions for the weekly test bank" },
];

export function ContentStudio() {
  const fileRef = useRef<HTMLInputElement>(null);
  const [docs, setDocs] = useState<any[]>([]);
  const [selectedDocs, setSelectedDocs] = useState<number[]>([]);
  const [target, setTarget] = useState("library");
  const [uploading, setUploading] = useState(false);
  const [extracting, setExtracting] = useState(false);
  const [extraction, setExtraction] = useState<any>(null);
  const [chosen, setChosen] = useState<number[]>([]);
  const [published, setPublished] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [error, setError] = useState("");

  function refresh() {
    api.get<{ documents: any[] }>("/admin/documents").then((d) => setDocs(d.documents));
    api.get<{ published: any[] }>("/admin/published").then((d) => setPublished(d.published));
    api.get("/admin/stats").then(setStats);
  }

  useEffect(refresh, []);

  async function onUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files?.length) return;
    setUploading(true);
    setError("");
    try {
      const form = new FormData();
      for (const f of Array.from(files)) form.append("files", f);
      await api.postForm("/admin/documents", form);
      refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  async function removeDoc(id: number) {
    await api.del(`/admin/documents/${id}`);
    setSelectedDocs((s) => s.filter((x) => x !== id));
    refresh();
  }

  async function runAgent() {
    if (!selectedDocs.length) return;
    setExtracting(true);
    setExtraction(null);
    setError("");
    try {
      const d = await api.post("/admin/extract", { documentIds: selectedDocs, target });
      setExtraction(d.extraction);
      setChosen(d.extraction.items.map((_: any, i: number) => i));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Extraction failed.");
    } finally {
      setExtracting(false);
    }
  }

  async function publish() {
    if (!extraction) return;
    await api.post(`/admin/publish/${extraction.id}`, { selectedIndexes: chosen });
    setExtraction(null);
    setSelectedDocs([]);
    refresh();
  }

  return (
    <div className="fade-in" style={{ maxWidth: 1050 }}>
      <h1 style={{ fontSize: 26, marginBottom: 6 }}>Content Studio</h1>
      <p style={{ fontSize: 13.5, color: "var(--ink2)", marginBottom: 22 }}>
        Upload Word/Excel documents and let ARITRA extract content for the Learner tabs — nothing is visible to learners until you publish.
      </p>

      {stats && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: 24 }}>
          <Stat label="Artifacts in register" value={stats.artifactsTotal} note="across 11 phases" />
          <Stat label="Live links published" value={stats.liveCount} note={`${stats.artifactsTotal - stats.liveCount} marked [ADD LINK]`} />
          <Stat label="Mandatory" value={stats.mandatory} note={`${stats.optional} optional`} />
          <Stat label="Certifications" value={stats.certifications} note="4 cohorts" />
        </div>
      )}

      <div className="card card-pad" style={{ marginBottom: 20 }}>
        <div style={{ fontWeight: 500, marginBottom: 10 }}>1. Upload documents</div>
        <input ref={fileRef} type="file" multiple accept=".docx,.xlsx,.xls,.pdf,.txt" onChange={onUpload} disabled={uploading} style={{ fontSize: 13 }} />
        {uploading && <div style={{ fontSize: 12.5, color: "var(--ink3)", marginTop: 8 }}>Uploading and parsing…</div>}
        {error && <div style={{ fontSize: 12.5, color: "var(--bad)", marginTop: 8 }}>{error}</div>}

        {docs.length > 0 && (
          <div style={{ display: "grid", gap: 6, marginTop: 14 }}>
            {docs.map((d) => (
              <label key={d.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 12px", borderRadius: 8, border: "1px solid var(--line)", fontSize: 13 }}>
                <input type="checkbox" checked={selectedDocs.includes(d.id)} onChange={(e) => setSelectedDocs((s) => (e.target.checked ? [...s, d.id] : s.filter((x) => x !== d.id)))} />
                <span style={{ flex: 1 }}>{d.filename}</span>
                <span style={{ fontSize: 11, color: "var(--ink3)" }}>{(d.size_bytes / 1024).toFixed(0)} KB</span>
                <span className="pill" style={{ background: d.status === "parsed" ? "var(--okSoft)" : "var(--badSoft)", color: d.status === "parsed" ? "var(--ok)" : "var(--bad)" }}>
                  {d.status}
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    removeDoc(d.id);
                  }}
                  style={{ border: 0, background: "none", color: "var(--ink3)", fontSize: 12 }}
                >
                  Remove
                </button>
              </label>
            ))}
          </div>
        )}
      </div>

      <div className="card card-pad" style={{ marginBottom: 20 }}>
        <div style={{ fontWeight: 500, marginBottom: 10 }}>2. Where should this publish?</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8, marginBottom: 16 }}>
          {TARGETS.map((t) => (
            <button
              key={t.k}
              onClick={() => setTarget(t.k)}
              style={{
                textAlign: "left",
                padding: "10px 12px",
                borderRadius: 10,
                border: target === t.k ? "1.5px solid var(--acc)" : "1.5px solid var(--line)",
                background: target === t.k ? "var(--accSoft)" : "var(--surface)",
              }}
            >
              <div style={{ fontSize: 12.5, fontWeight: 500 }}>{t.label}</div>
              <div style={{ fontSize: 10.5, color: "var(--ink3)", marginTop: 3 }}>{t.note}</div>
            </button>
          ))}
        </div>
        <button className="btn btn-primary" onClick={runAgent} disabled={!selectedDocs.length || extracting}>
          {extracting ? "Aritra is extracting…" : "Run extraction agent →"}
        </button>
      </div>

      {extraction && (
        <div className="card card-pad" style={{ marginBottom: 20 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
            <div>
              <div style={{ fontWeight: 500, marginBottom: 4 }}>3. Review before publishing</div>
              <div style={{ fontSize: 12.5, color: "var(--ink2)" }}>{extraction.summary}</div>
            </div>
            <span className="pill" style={{ background: extraction.mode === "ai" ? "var(--accSoft)" : "var(--warnSoft)", color: extraction.mode === "ai" ? "var(--acc)" : "var(--warn)" }}>
              {extraction.mode === "ai" ? "AI extraction" : "Heuristic extraction"}
            </span>
          </div>

          {extraction.cautions?.length > 0 && (
            <div style={{ background: "var(--warnSoft)", borderRadius: 9, padding: "10px 12px", marginBottom: 14 }}>
              {extraction.cautions.map((c: string, i: number) => (
                <div key={i} style={{ fontSize: 12, color: "var(--warn)", marginBottom: i < extraction.cautions.length - 1 ? 4 : 0 }}>
                  {c}
                </div>
              ))}
            </div>
          )}

          <div style={{ display: "grid", gap: 8, marginBottom: 16 }}>
            {extraction.items.map((it: any, i: number) => (
              <label key={i} style={{ display: "flex", alignItems: "flex-start", gap: 10, padding: "10px 12px", borderRadius: 9, border: "1px solid var(--line)" }}>
                <input type="checkbox" checked={chosen.includes(i)} onChange={(e) => setChosen((c) => (e.target.checked ? [...c, i] : c.filter((x) => x !== i)))} style={{ marginTop: 3 }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 500 }}>{it.name}</div>
                  <div style={{ fontSize: 11.5, color: "var(--ink3)" }}>{it.meta}</div>
                  {it.body?.content && <div style={{ fontSize: 12, color: "var(--ink2)", marginTop: 6 }}>{it.body.content.slice(0, 200)}…</div>}
                  {it.body?.technicalDef && <div style={{ fontSize: 12, color: "var(--ink2)", marginTop: 6 }}>{it.body.technicalDef}</div>}
                  {it.body?.question && <div style={{ fontSize: 12, color: "var(--ink2)", marginTop: 6 }}>{it.body.question}</div>}
                </div>
                <span className="pill" style={{ background: it.confidence >= 80 ? "var(--okSoft)" : "var(--warnSoft)", color: it.confidence >= 80 ? "var(--ok)" : "var(--warn)" }}>
                  {it.confidence}%
                </span>
              </label>
            ))}
          </div>

          <button className="btn btn-primary" onClick={publish} disabled={!chosen.length}>
            Publish {chosen.length} item{chosen.length === 1 ? "" : "s"} →
          </button>
        </div>
      )}

      <div className="card card-pad">
        <div style={{ fontWeight: 500, marginBottom: 12 }}>Recently published</div>
        {published.length === 0 ? (
          <div style={{ fontSize: 13, color: "var(--ink3)" }}>Nothing published yet.</div>
        ) : (
          <div style={{ display: "grid", gap: 6 }}>
            {published.map((p) => (
              <div key={p.id} style={{ display: "flex", justifyContent: "space-between", fontSize: 13, padding: "6px 0" }}>
                <span>{p.title}</span>
                <span style={{ color: "var(--ink3)", fontSize: 11.5 }}>{p.target}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function Stat({ label, value, note }: { label: string; value: number | string; note: string }) {
  return (
    <div className="card card-pad" style={{ textAlign: "center" }}>
      <div style={{ fontSize: 20, fontWeight: 600 }}>{value}</div>
      <div style={{ fontSize: 11.5, color: "var(--ink2)", marginTop: 4 }}>{label}</div>
      <div style={{ fontSize: 10, color: "var(--ink3)" }}>{note}</div>
    </div>
  );
}
