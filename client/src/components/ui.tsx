import type { ReactNode } from "react";

export function Pill({ children, style }: { children: ReactNode; style?: React.CSSProperties }) {
  return (
    <span className="pill" style={style}>
      {children}
    </span>
  );
}

export function ProgressBar({ pct, color }: { pct: number; color?: string }) {
  return (
    <div className="bar-track">
      <div className="bar-fill" style={{ width: `${Math.max(0, Math.min(100, pct))}%`, background: color }} />
    </div>
  );
}

export function EmptyState({ title, note }: { title: string; note?: string }) {
  return (
    <div
      style={{
        padding: "48px 24px",
        textAlign: "center",
        color: "var(--ink3)",
        border: "1px dashed var(--line2)",
        borderRadius: 16,
      }}
    >
      <div style={{ fontSize: 15, color: "var(--ink2)", marginBottom: 4 }}>{title}</div>
      {note && <div style={{ fontSize: 13 }}>{note}</div>}
    </div>
  );
}

export function Spinner() {
  return (
    <div style={{ display: "flex", justifyContent: "center", padding: 40, color: "var(--ink3)", fontSize: 13.5 }}>
      Loading…
    </div>
  );
}

export function Kicker({ children }: { children: ReactNode }) {
  return (
    <div
      style={{
        fontSize: 11,
        letterSpacing: ".12em",
        textTransform: "uppercase",
        color: "var(--ink3)",
        marginBottom: 6,
        fontWeight: 500,
      }}
    >
      {children}
    </div>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { bg: string; fg: string; label: string }> = {
    done: { bg: "var(--okSoft)", fg: "var(--ok)", label: "Completed" },
    active: { bg: "var(--accSoft)", fg: "var(--acc)", label: "In progress" },
    todo: { bg: "var(--sunk)", fg: "var(--ink2)", label: "Not started" },
    skipped: { bg: "transparent", fg: "var(--ink3)", label: "Skipped" },
    "not-in-plan": { bg: "transparent", fg: "var(--ink3)", label: "Not in your plan" },
  };
  const s = map[status] || map.todo;
  return <Pill style={{ background: s.bg, color: s.fg }}>{s.label}</Pill>;
}

export function ReqBadge({ req }: { req: string | null }) {
  const mandatory = req === "Mandatory";
  return (
    <Pill style={{ background: mandatory ? "var(--accSoft)" : "var(--sunk)", color: mandatory ? "var(--acc)" : "var(--ink3)" }}>
      {req || "—"}
    </Pill>
  );
}
