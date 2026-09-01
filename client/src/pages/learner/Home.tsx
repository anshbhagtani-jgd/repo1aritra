import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../../api";
import { ProgressBar, Spinner } from "../../components/ui";
import { useAuth } from "../../context/AuthContext";

type Plan = {
  cohort: string;
  cohortMeta: { label: string; description: string; meta: string; experience: string } | null;
  weeks: any[];
  capScores: Record<string, number> | null;
  diagnosticTaken: boolean;
  overall: { done: number; total: number; pct: number };
  currentWeek: any;
  firstOpen: any;
};

export function Home() {
  const { user } = useAuth();
  const nav = useNavigate();
  const [plan, setPlan] = useState<Plan | null>(null);

  useEffect(() => {
    api.get<Plan>("/learner/plan").then(setPlan);
  }, []);

  if (!plan) return <Spinner />;

  const modules = plan.currentWeek?.modules?.slice(0, 8) || [];

  return (
    <div className="fade-in" style={{ maxWidth: 1080 }}>
      <div style={{ marginBottom: 28 }}>
        <div style={{ fontSize: 12, color: "var(--ink3)", marginBottom: 4 }}>
          {plan.cohortMeta?.label} · {plan.cohortMeta?.meta}
        </div>
        <h1 style={{ fontSize: 28, letterSpacing: "-.02em" }}>Welcome back, {user?.name.split(" ")[0]}</h1>
      </div>

      {!plan.diagnosticTaken && (
        <div
          className="card card-pad"
          style={{ marginBottom: 22, background: "var(--accSoft)", border: "1px solid var(--accLine)", display: "flex", justifyContent: "space-between", alignItems: "center" }}
        >
          <div>
            <div style={{ fontWeight: 500, marginBottom: 3 }}>Take the diagnostic to shorten your plan.</div>
            <div style={{ fontSize: 13, color: "var(--ink2)" }}>Eight scenario questions across six capability areas.</div>
          </div>
          <button className="btn btn-primary" onClick={() => nav("/diagnostic")}>
            Take the diagnostic →
          </button>
        </div>
      )}

      <div className="card card-pad" style={{ marginBottom: 22 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 10 }}>
          <div style={{ fontSize: 13, color: "var(--ink2)" }}>Overall progress</div>
          <div style={{ fontSize: 22, fontWeight: 600 }}>{plan.overall.pct}%</div>
        </div>
        <ProgressBar pct={plan.overall.pct} />
        <div style={{ fontSize: 12.5, color: "var(--ink3)", marginTop: 8 }}>
          {plan.overall.done} of {plan.overall.total} items completed
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, marginBottom: 28 }}>
        {[
          { kicker: "PM Toolkit", title: "Which template do I need?", desc: "Describe your situation and Aritra maps it to the register.", cta: "Open the toolkit", to: "/app/toolkit" },
          { kicker: "Ask Aritra", title: "Stuck on an artifact?", desc: "Ask what a Charter must contain, or which certification comes first.", cta: "Start a conversation", to: "/app/ask" },
          { kicker: "Certifications", title: "42-credential framework", desc: "Cohort-mapped roadmap with prerequisites, effort and cost.", cta: "See your track", to: "/app/certs" },
        ].map((c) => (
          <div key={c.title} className="card card-pad" style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 11, letterSpacing: ".08em", textTransform: "uppercase", color: "var(--acc)", marginBottom: 8 }}>{c.kicker}</div>
            <div style={{ fontSize: 15.5, fontWeight: 600, marginBottom: 8 }}>{c.title}</div>
            <div style={{ fontSize: 13, color: "var(--ink2)", lineHeight: 1.5, marginBottom: 16, flex: 1 }}>{c.desc}</div>
            <button className="btn btn-sunk" onClick={() => nav(c.to)}>
              {c.cta} →
            </button>
          </div>
        ))}
      </div>

      <div className="card card-pad">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <div>
            <div style={{ fontSize: 11, color: "var(--ink3)", textTransform: "uppercase", letterSpacing: ".08em" }}>
              Phase {plan.currentWeek?.n}
            </div>
            <div style={{ fontSize: 17, fontWeight: 600 }}>{plan.currentWeek?.title}</div>
          </div>
          <button className="btn btn-ghost" onClick={() => nav("/app/path")}>
            View full path →
          </button>
        </div>
        <div style={{ display: "grid", gap: 8 }}>
          {modules.map((m: any) => (
            <button
              key={m.id}
              onClick={() => nav(`/app/module/${m.id}`)}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "12px 14px",
                borderRadius: 10,
                border: "1px solid var(--line)",
                background: m.status === "active" ? "var(--accSoft)" : "var(--surface)",
                textAlign: "left",
              }}
            >
              <div style={{ fontSize: 13.5 }}>{m.title}</div>
              <div style={{ fontSize: 11.5, color: "var(--ink3)" }}>
                {m.dur} · {m.status === "done" ? "Completed" : m.status === "skipped" ? "Skipped" : "Not started"}
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
