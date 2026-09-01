# ARITRA — PM Enablement Platform (by Celebal Technologies)

A full-stack implementation of the Aritra PM enablement platform, built from the Claude Design
handoff bundle in `project/` and `chats/` (kept for reference).

Real, persistent implementation — not a prototype: Postgres-backed accounts and progress tracking,
role-based auth (Learner / Leadership / Admin), and an LLM-backed ARITRA assistant + document
extraction agent that runs for real when an API key is configured, with a clearly-labelled
deterministic fallback when it isn't.

## Architecture

- **`server/`** — Node + Express + TypeScript API, PostgreSQL via `pg`. Auth (JWT in an httpOnly
  cookie), learner progress, diagnostics, assessments, leadership analytics, and the Content Studio
  (document upload → extraction agent → publish) all live here. See `server/src/db/schema.sql` for
  the full schema and `server/src/services/content.ts` for the register/cohort logic ported from
  the design prototype.
- **`client/`** — Vite + React + TypeScript SPA. `react-router` for navigation, no external UI
  library — styling is hand-rolled against the design tokens (OKLCH color system, light/dark) from
  the original prototype.
- **`project/`** — the original Claude Design handoff bundle (`Aritra.dc.html`, `aritra-data.js`,
  `support.js`). Not part of the running app; kept as the source-of-truth for content and design
  intent. `aritra-data.js` is read directly by `server/src/db/seed.ts` to seed the register.

## Setup

Requires Node 20+ and PostgreSQL.

```bash
# 1. Database
createuser aritra --pwprompt   # or use an existing role; set DATABASE_URL to match
createdb aritra -O aritra

# 2. Server
cd server
cp .env.example .env           # edit DATABASE_URL / JWT_SECRET / ANTHROPIC_API_KEY as needed
npm install
npm run migrate                # creates tables
npm run seed                   # loads phases/artifacts/cohorts/certs/glossary from ../project/aritra-data.js
npm run dev                    # http://localhost:4000

# 3. Client (separate terminal)
cd client
npm install
npm run dev                    # http://localhost:5173 (proxies /api to :4000)
```

Open `http://localhost:5173`, sign up as a Learner (pick a level), or as Leadership/Admin.

## Environment variables (`server/.env`)

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | Postgres connection string |
| `JWT_SECRET` | Signs the session cookie — set a real secret in production |
| `PORT` | API port (default 4000) |
| `CLIENT_ORIGIN` | Allowed CORS origin for the client |
| `ANTHROPIC_API_KEY` | **Optional.** When set, the ARITRA chat and the Content Studio document-extraction agent call the real Anthropic API. When unset, both fall back to deterministic, register-grounded behavior (keyword-matched Q&A for chat; heading/paragraph-split extraction for documents) — the UI labels responses accordingly ("Register-grounded" / "Heuristic extraction") so it's never silently pretending to be AI-generated. |
| `ANTHROPIC_MODEL` | Model id to use when the key is set (default `claude-sonnet-5`) |

## What's implemented

- **Auth**: separate sign-up/sign-in for Learner / Leadership / Admin, with level (cohort) selection
  at learner sign-up. Passwords hashed with bcrypt, sessions via JWT cookie.
- **Learner**: diagnostic → personalised phase plan (skip/required/recommended), module detail with
  Learn/Understand/Register entry/Template/Mistakes/Q&A/Quiz tabs, Artifact Library, PM Toolkit with
  a "which template do I need?" situation-matcher, Certifications (42-credential framework with live
  links), Assessments (diagnostic, per-artifact quick checks, weekly tests per phase, timed final
  exam), My Progress, and a Data Dictionary (92 terms, technical + plain-language definitions).
- **Leadership**: Program Dashboard, Learner Progress roster + detail drill-down, Competency
  Insights matrix, Assessment Analytics (score distribution, most-missed questions, diagnostic→final
  delta), Content Analytics — all computed live from real signups and activity, not mock data.
- **Admin — Content Studio**: upload Word/Excel/PDF documents, run the extraction agent against a
  chosen target (Artifact Library / PM Toolkit / Data Dictionary / Assessments), review extracted
  items with confidence scores before publishing — nothing reaches learners until published.
- **ARITRA**: a persistent chat bubble on every screen for every role, plus a dedicated "Ask Aritra"
  page, both backed by the same chat service.

## Notable decisions from the implementation

- The prototype's fake demo learners/scores were replaced with real computation from actual
  signups — dashboards start empty and populate as people use the platform.
- The prototype's chat/extraction "agent" was keyword-matching; this build wires a real LLM call
  behind a service interface, with the original keyword-matching kept as the fallback when no API
  key is configured (per explicit decision — see conversation).
