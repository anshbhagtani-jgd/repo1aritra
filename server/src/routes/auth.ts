import { Router } from "express";
import { query } from "../db/pool.js";
import { hashPassword, verifyPassword, signToken } from "../services/auth.js";
import { requireAuth } from "../middleware/requireAuth.js";

export const authRouter = Router();

const COOKIE_OPTS = {
  httpOnly: true,
  sameSite: "lax" as const,
  maxAge: 30 * 24 * 60 * 60 * 1000,
};

const VALID_ROLES = ["learner", "manager", "admin"];
const VALID_COHORTS = ["fresher", "mid", "existing", "senior"];

authRouter.post("/signup", async (req, res) => {
  const { name, email, password, role, cohort } = req.body || {};
  if (!name?.trim() || !email?.trim() || !password || password.length < 6) {
    return res.status(400).json({ error: "Enter your name, work email and a password of at least 6 characters." });
  }
  if (!VALID_ROLES.includes(role)) {
    return res.status(400).json({ error: "Invalid role." });
  }
  if (role === "learner" && !VALID_COHORTS.includes(cohort)) {
    return res.status(400).json({ error: "Select your level to continue." });
  }

  const existing = await query("SELECT id FROM users WHERE email = $1", [email.trim().toLowerCase()]);
  if (existing.rows.length) {
    return res.status(409).json({ error: "An account with this email already exists. Sign in instead." });
  }

  const hash = await hashPassword(password);
  const result = await query(
    `INSERT INTO users (name, email, password_hash, role, cohort)
     VALUES ($1,$2,$3,$4,$5) RETURNING id, name, email, role, cohort`,
    [name.trim(), email.trim().toLowerCase(), hash, role, role === "learner" ? cohort : null]
  );
  const user = result.rows[0];
  const token = signToken({ id: user.id, role: user.role, name: user.name, email: user.email });
  res.cookie("aritra_token", token, COOKIE_OPTS);
  res.json({ user });
});

authRouter.post("/signin", async (req, res) => {
  const { email, password, role } = req.body || {};
  if (!email?.trim() || !password) {
    return res.status(400).json({ error: "Enter your email and password." });
  }
  const result = await query(
    "SELECT id, name, email, role, cohort, password_hash FROM users WHERE email = $1",
    [email.trim().toLowerCase()]
  );
  const user = result.rows[0];
  if (!user || !(await verifyPassword(password, user.password_hash))) {
    return res.status(401).json({ error: "Incorrect email or password." });
  }
  if (role && VALID_ROLES.includes(role) && role !== user.role) {
    const label = user.role === "learner" ? "Learner" : user.role === "manager" ? "Leadership" : "Admin";
    return res.status(401).json({ error: `This account is registered as ${label}. Use the ${label} sign-in tab.` });
  }
  const token = signToken({ id: user.id, role: user.role, name: user.name, email: user.email });
  res.cookie("aritra_token", token, COOKIE_OPTS);
  delete user.password_hash;
  res.json({ user });
});

authRouter.post("/signout", (_req, res) => {
  res.clearCookie("aritra_token");
  res.json({ ok: true });
});

authRouter.get("/me", requireAuth, async (req, res) => {
  const result = await query(
    "SELECT id, name, email, role, cohort, reporting_manager FROM users WHERE id = $1",
    [req.user!.id]
  );
  const user = result.rows[0];
  if (!user) return res.status(404).json({ error: "Account not found." });
  res.json({ user });
});
