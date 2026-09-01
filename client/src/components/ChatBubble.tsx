import { useEffect, useRef, useState } from "react";
import { api } from "../api";

type Msg = { role: "user" | "aritra"; text: string; sources?: string[]; mode?: string };

export function ChatBubble() {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [llmEnabled, setLlmEnabled] = useState<boolean | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    api.get<{ llmEnabled: boolean }>("/chat/status").then((d) => setLlmEnabled(d.llmEnabled));
    api.get<{ messages: Msg[] }>("/chat/history?scope=bubble").then((d) => setMsgs(d.messages));
  }, [open]);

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
      const reply = await api.post<Msg>("/chat/send", { message: q, scope: "bubble" });
      setMsgs((m) => [...m, reply]);
    } catch {
      setMsgs((m) => [...m, { role: "aritra", text: "Something went wrong reaching Aritra. Try again." }]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      {open && (
        <div
          className="card scale-in"
          style={{
            position: "fixed",
            bottom: 92,
            right: 24,
            width: 380,
            maxWidth: "calc(100vw - 32px)",
            height: 520,
            display: "flex",
            flexDirection: "column",
            boxShadow: "var(--sh3)",
            zIndex: 1000,
            overflow: "hidden",
          }}
        >
          <div
            style={{
              padding: "14px 16px",
              borderBottom: "1px solid var(--line)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div>
              <div style={{ fontSize: 13.5, fontWeight: 600 }}>Ask ARITRA</div>
              <div style={{ fontSize: 11, color: "var(--ink3)" }}>
                {llmEnabled === null ? "" : llmEnabled ? "LLM-grounded answers" : "Register-grounded answers (no LLM key configured)"}
              </div>
            </div>
            <button className="btn btn-ghost" style={{ padding: "6px 10px", fontSize: 12 }} onClick={() => setOpen(false)}>
              ✕
            </button>
          </div>
          <div ref={scrollRef} style={{ flex: 1, overflowY: "auto", padding: 14, display: "flex", flexDirection: "column", gap: 10 }}>
            {msgs.length === 0 && (
              <div style={{ fontSize: 13, color: "var(--ink3)", padding: "20px 4px" }}>
                Ask about any artifact, phase, or PM term — e.g. "What should a project charter contain?"
              </div>
            )}
            {msgs.map((m, i) => (
              <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: m.role === "user" ? "flex-end" : "flex-start" }}>
                <div
                  style={{
                    maxWidth: "88%",
                    padding: "9px 13px",
                    borderRadius: 12,
                    fontSize: 13,
                    lineHeight: 1.5,
                    whiteSpace: "pre-wrap",
                    background: m.role === "user" ? "var(--acc)" : "var(--sunk)",
                    color: m.role === "user" ? "var(--accInk)" : "var(--ink)",
                  }}
                >
                  {m.text}
                </div>
                {m.sources && m.sources.length > 0 && (
                  <div style={{ fontSize: 10.5, color: "var(--ink3)", marginTop: 3 }}>{m.sources.join(" · ")}</div>
                )}
              </div>
            ))}
            {busy && <div style={{ fontSize: 12, color: "var(--ink3)" }}>Aritra is thinking…</div>}
          </div>
          <div style={{ padding: 12, borderTop: "1px solid var(--line)", display: "flex", gap: 8 }}>
            <input
              className="input"
              placeholder="Ask a question…"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && send()}
            />
            <button className="btn btn-primary" onClick={() => send()} disabled={busy}>
              Send
            </button>
          </div>
        </div>
      )}

      <button
        onClick={() => setOpen((o) => !o)}
        aria-label="Ask ARITRA"
        style={{
          position: "fixed",
          bottom: 24,
          right: 24,
          width: 56,
          height: 56,
          borderRadius: "50%",
          background: "linear-gradient(160deg, oklch(0.72 0.12 190), oklch(0.50 0.13 196))",
          color: "#fff",
          border: "none",
          boxShadow: "var(--sh3)",
          fontSize: 13,
          fontWeight: 700,
          letterSpacing: ".02em",
          zIndex: 1000,
        }}
      >
        {open ? "✕" : "AI"}
      </button>
    </>
  );
}
