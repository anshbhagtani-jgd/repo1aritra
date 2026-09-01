import { NavLink, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { ChatBubble } from "./ChatBubble";

const NAV: Record<string, { to: string; label: string }[]> = {
  learner: [
    { to: "home", label: "Home" },
    { to: "path", label: "My Learning Path" },
    { to: "library", label: "Artifact Library" },
    { to: "toolkit", label: "PM Toolkit" },
    { to: "ask", label: "Ask Aritra" },
    { to: "certs", label: "Certifications" },
    { to: "assessments", label: "Assessments" },
    { to: "progress", label: "My Progress" },
    { to: "dictionary", label: "Data Dictionary" },
  ],
  manager: [
    { to: "overview", label: "Program Dashboard" },
    { to: "learners", label: "Learner Progress" },
    { to: "competency", label: "Competency Insights" },
    { to: "analytics", label: "Assessment Analytics" },
    { to: "content", label: "Content Analytics" },
    { to: "ask", label: "Ask Aritra" },
    { to: "dictionary", label: "Data Dictionary" },
  ],
  admin: [
    { to: "studio", label: "Content Studio" },
    { to: "content", label: "Content Analytics" },
    { to: "ask", label: "Ask Aritra" },
    { to: "dictionary", label: "Data Dictionary" },
  ],
};

const ROLE_LABEL: Record<string, string> = { learner: "Learner", manager: "Leadership", admin: "Admin" };

export function AppShell() {
  const { user, signOut } = useAuth();
  const { theme, toggle } = useTheme();
  const loc = useLocation();
  if (!user) return null;

  const items = NAV[user.role] || NAV.learner;
  const active = items.find((i) => loc.pathname.includes(`/${i.to}`));

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "var(--bg)" }}>
      <aside
        style={{
          width: 248,
          flexShrink: 0,
          borderRight: "1px solid var(--line)",
          padding: "22px 16px",
          display: "flex",
          flexDirection: "column",
          gap: 4,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "0 8px", marginBottom: 26 }}>
          <div
            style={{
              width: 16,
              height: 16,
              transform: "rotate(45deg)",
              borderRadius: 4,
              background: "linear-gradient(140deg, oklch(0.70 0.13 190), oklch(0.45 0.12 198))",
            }}
          />
          <div style={{ lineHeight: 1.1 }}>
            <div style={{ fontSize: 14, fontWeight: 600, letterSpacing: ".28em" }}>ARITRA</div>
          </div>
        </div>

        <div style={{ fontSize: 11, letterSpacing: ".08em", textTransform: "uppercase", color: "var(--ink3)", padding: "0 8px", marginBottom: 8 }}>
          {ROLE_LABEL[user.role]}
        </div>

        {items.map((item) => (
          <NavLink
            key={item.to}
            to={`/app/${item.to}`}
            style={({ isActive }) => ({
              display: "flex",
              alignItems: "center",
              gap: 10,
              padding: "9px 12px",
              borderRadius: 9,
              fontSize: 13.5,
              color: isActive ? "var(--ink)" : "var(--ink2)",
              background: isActive ? "var(--sunk)" : "transparent",
              fontWeight: isActive ? 500 : 400,
              textDecoration: "none",
            })}
          >
            <span
              style={{
                width: 5,
                height: 5,
                borderRadius: 99,
                background: active?.to === item.to ? "var(--acc)" : "var(--line2)",
              }}
            />
            {item.label}
          </NavLink>
        ))}

        <div style={{ flex: 1 }} />

        <div style={{ padding: "10px 8px", borderTop: "1px solid var(--line)", marginTop: 8 }}>
          <div style={{ fontSize: 13, fontWeight: 500 }}>{user.name}</div>
          <div style={{ fontSize: 11.5, color: "var(--ink3)", marginBottom: 10 }}>{user.email}</div>
          <div style={{ display: "flex", gap: 8 }}>
            <button className="btn btn-ghost" style={{ flex: 1, padding: "7px 10px", fontSize: 12.5 }} onClick={toggle}>
              {theme === "light" ? "◑ Dark" : "◐ Light"}
            </button>
            <button className="btn btn-ghost" style={{ flex: 1, padding: "7px 10px", fontSize: 12.5 }} onClick={() => signOut()}>
              Sign out
            </button>
          </div>
        </div>
      </aside>

      <main style={{ flex: 1, minWidth: 0, padding: "28px 36px 100px" }}>
        <div style={{ fontSize: 12, color: "var(--ink3)", marginBottom: 18 }}>
          {ROLE_LABEL[user.role]} / {active?.label || ""}
        </div>
        <Outlet />
      </main>

      <ChatBubble />
    </div>
  );
}
