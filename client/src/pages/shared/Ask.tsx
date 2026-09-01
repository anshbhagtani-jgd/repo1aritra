import { useEffect, useRef, useState } from "react";
import { api } from "../../api";

const PROMPTS = [
  "Explain SOW vs RFP",
  "What should a project charter contain?",
  "Help me prepare for project kickoff",
  "Explain the WSR to a new PM",
  "What should I include in a RAID log?",
  "Which certification should I take first?",
  "What does the register require at closure?",
];

type Msg = { role: "user" | "aritra"; text: string; sources?: string[] };

export function Ask() {
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [llmEnabled, setLlmEnabled] = useState<boolean | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    api.get<{ llmEnabled: boolean }>("/chat/status").then((d) => setLlmEnabled(d.llmEnabled));
    api.get<{ messages: Msg[] }>("/chat/history?scope=ask").then((d) => setMsgs(d.messages));
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [msgs, busy]);

  async function send(text?: string) {
    const q = (text ?? input).trim();
    if (!q || busy) return;
    setMsgs((m) => [...m, { role: "user", text: q }]);
    setInput("");
    setBusy(true);
    try {
      const reply = await api.post<Msg>("/chat/send", { message: q, scope: "ask" });
      setMsgs((m) => [...m, reply]);
    } finally {
      setBusy(false);
    }
  }

  const sourcesPanel = [
    { name: "PM artifact register (75)", live: true },
    { name: "Cohort enablement plans (4)", live: true },
    { name: "Certification framework (42)", live: true },
    { name: "Data dictionary (92 terms)", live: true },
    { name: "SharePoint document library", live: llmEnabled === true },
  ];

  return (
    <div className="fade-in" style={{ maxWidth: 1080, display: "grid", gridTemplateColumns: "1fr 260px", gap: 24, height: "calc(100vh - 140px)" }}>
      <div className="card" style={{ display: "flex", flexDirection: "column", overflow: "hidden" }}>
        <div style={{ padding: "16px 20px", borderBottom: "1px solid var(--line)" }}>
          <div style={{ fontSize: 16, fontWeight: 600 }}>Ask Aritra</div>
          <div style={{ fontSize: 11.5, color: "var(--ink3)" }}>
            {llmEnabled === null ? "" : llmEnabled ? "Answers grounded by a live LLM call over the register." : "Register-grounded keyword matching (no LLM key configured)."}
          </div>
        </div>
        <div ref={scrollRef} style={{ flex: 1, overflowY: "auto", padding: 20, display: "flex", flexDirection: "column", gap: 14 }}>
          {msgs.length === 0 && (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignContent: "flex-start" }}>
              {PROMPTS.map((p) => (
                <button key={p} className="tag-btn" onClick={() => send(p)}>
                  {p}
                </button>
              ))}
            </div>
          )}
          {msgs.map((m, i) => (
            <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: m.role === "user" ? "flex-end" : "flex-start" }}>
              <div
                style={{
                  maxWidth: "80%",
                  padding: "12px 16px",
                  borderRadius: 14,
                  fontSize: 13.5,
                  lineHeight: 1.6,
                  whiteSpace: "pre-wrap",
                  background: m.role === "user" ? "var(--acc)" : "var(--sunk)",
                  color: m.role === "user" ? "var(--accInk)" : "var(--ink)",
                }}
              >
                {m.text}
              </div>
              {m.sources && m.sources.length > 0 && <div style={{ fontSize: 11, color: "var(--ink3)", marginTop: 4 }}>{m.sources.join(" · ")}</div>}
            </div>
          ))}
          {busy && <div style={{ fontSize: 12.5, color: "var(--ink3)" }}>Aritra is thinking…</div>}
        </div>
        <div style={{ padding: 16, borderTop: "1px solid var(--line)", display: "flex", gap: 10 }}>
          <input className="input" placeholder="Ask about any artifact, phase or term…" value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()} />
          <button className="btn btn-primary" onClick={() => send()} disabled={busy}>
            Send
          </button>
        </div>
      </div>

      <div className="card card-pad" style={{ alignSelf: "start" }}>
        <div style={{ fontSize: 12.5, fontWeight: 500, marginBottom: 12 }}>Sources loaded</div>
        <div style={{ display: "grid", gap: 10 }}>
          {sourcesPanel.map((s) => (
            <div key={s.name} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12 }}>
              <span style={{ width: 6, height: 6, borderRadius: 99, background: s.live ? "var(--ok)" : "var(--warn)" }} />
              <span style={{ flex: 1 }}>{s.name}</span>
              <span style={{ color: "var(--ink3)", fontSize: 10.5 }}>{s.live ? "Loaded" : "Mock"}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
