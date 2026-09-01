import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth, type Role } from "../context/AuthContext";
import { ApiError } from "../api";

const ROLE_TABS: { key: Role; label: string }[] = [
  { key: "learner", label: "Learner" },
  { key: "manager", label: "Leadership" },
  { key: "admin", label: "Admin" },
];

const LEVELS: { key: string; label: string; desc: string }[] = [
  { key: "fresher", label: "New PM — Fresher", desc: "No prior PM experience" },
  { key: "mid", label: "New PM — Mid Level (5+ yrs)", desc: "Experience elsewhere" },
  { key: "existing", label: "Existing PM at Celebal", desc: "Already delivering here" },
  { key: "senior", label: "New PM — Senior (10+ yrs)", desc: "Ten years or more" },
];

export function Auth() {
  const { signIn, signUp } = useAuth();
  const nav = useNavigate();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [role, setRole] = useState<Role>("learner");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [level, setLevel] = useState("fresher");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      if (mode === "signup") {
        await signUp(name, email, password, role, role === "learner" ? level : undefined);
        nav(role === "learner" ? "/diagnostic" : "/app");
      } else {
        await signIn(email, password, role);
        nav("/app");
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "var(--bg)",
        padding: 24,
      }}
    >
      <div className="card card-pad scale-in" style={{ width: 440, maxWidth: "100%" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 22 }}>
          <div
            style={{
              width: 16,
              height: 16,
              transform: "rotate(45deg)",
              borderRadius: 4,
              background: "linear-gradient(140deg, oklch(0.60 0.13 190), oklch(0.42 0.12 198))",
            }}
          />
          <div style={{ fontSize: 14, fontWeight: 600, letterSpacing: ".28em" }}>ARITRA</div>
        </div>

        <div style={{ display: "flex", gap: 6, marginBottom: 18, background: "var(--sunk)", borderRadius: 10, padding: 4 }}>
          {ROLE_TABS.map((t) => (
            <button
              key={t.key}
              onClick={() => {
                setRole(t.key);
                setError("");
              }}
              style={{
                flex: 1,
                padding: "8px 6px",
                borderRadius: 7,
                fontSize: 12.5,
                border: 0,
                background: role === t.key ? "var(--surface)" : "transparent",
                color: role === t.key ? "var(--ink)" : "var(--ink2)",
                fontWeight: role === t.key ? 500 : 400,
                boxShadow: role === t.key ? "var(--sh1)" : "none",
              }}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div style={{ display: "flex", gap: 18, marginBottom: 20, fontSize: 13.5 }}>
          <button
            onClick={() => setMode("signin")}
            style={{ border: 0, background: "none", padding: 0, color: mode === "signin" ? "var(--ink)" : "var(--ink3)", fontWeight: mode === "signin" ? 600 : 400, borderBottom: mode === "signin" ? "2px solid var(--acc)" : "2px solid transparent", paddingBottom: 6 }}
          >
            Sign in
          </button>
          <button
            onClick={() => setMode("signup")}
            style={{ border: 0, background: "none", padding: 0, color: mode === "signup" ? "var(--ink)" : "var(--ink3)", fontWeight: mode === "signup" ? 600 : 400, borderBottom: mode === "signup" ? "2px solid var(--acc)" : "2px solid transparent", paddingBottom: 6 }}
          >
            Create account
          </button>
        </div>

        <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {mode === "signup" && (
            <input className="input" placeholder="Full name" value={name} onChange={(e) => setName(e.target.value)} required />
          )}
          <input
            className="input"
            type="email"
            placeholder="Work email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input
            className="input"
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={6}
          />

          {mode === "signup" && role === "learner" && (
            <div>
              <div style={{ fontSize: 12.5, color: "var(--ink2)", marginBottom: 8 }}>Select your level</div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                {LEVELS.map((l) => (
                  <button
                    type="button"
                    key={l.key}
                    onClick={() => setLevel(l.key)}
                    style={{
                      textAlign: "left",
                      padding: "10px 12px",
                      borderRadius: 10,
                      border: level === l.key ? "1.5px solid var(--acc)" : "1.5px solid var(--line)",
                      background: level === l.key ? "var(--accSoft)" : "var(--surface)",
                      fontSize: 12,
                    }}
                  >
                    <div style={{ fontWeight: 500, marginBottom: 2 }}>{l.label}</div>
                    <div style={{ color: "var(--ink3)", fontSize: 11 }}>{l.desc}</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {error && <div style={{ fontSize: 12.5, color: "var(--bad)", background: "var(--badSoft)", padding: "8px 12px", borderRadius: 8 }}>{error}</div>}

          <button className="btn btn-primary" type="submit" disabled={busy} style={{ justifyContent: "center", marginTop: 6 }}>
            {busy ? "Please wait…" : mode === "signup" ? "Create account" : "Sign in"}
          </button>
        </form>
      </div>
    </div>
  );
}
