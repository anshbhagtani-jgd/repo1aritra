-- Aritra PM Enablement Platform — schema

CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('learner','manager','admin')),
  cohort TEXT, -- fresher | mid | existing | senior, learners only
  reporting_manager TEXT DEFAULT 'Abhishek Goyal',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS phases (
  n INTEGER PRIMARY KEY,
  title TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS artifacts (
  no INTEGER PRIMARY KEY,
  phase INTEGER NOT NULL REFERENCES phases(n),
  name TEXT NOT NULL,
  link TEXT,
  desc_text TEXT,
  status TEXT,
  remark TEXT,
  freq TEXT,
  req TEXT -- Mandatory | Optional
);

CREATE TABLE IF NOT EXISTS cohort_plans (
  cohort TEXT PRIMARY KEY,
  label TEXT NOT NULL,
  description TEXT,
  meta TEXT,
  experience TEXT,
  stages JSONB NOT NULL,
  certs JSONB NOT NULL
);

CREATE TABLE IF NOT EXISTS certifications (
  id SERIAL PRIMARY KEY,
  no INTEGER,
  name TEXT NOT NULL,
  category TEXT,
  body TEXT,
  prereq TEXT,
  format TEXT,
  effort TEXT,
  cost TEXT,
  validity TEXT,
  why TEXT,
  window_text TEXT,
  note TEXT,
  url TEXT,
  fresher_level TEXT,
  mid_level TEXT,
  existing_level TEXT,
  senior_level TEXT
);

CREATE TABLE IF NOT EXISTS cert_counts (
  cohort TEXT PRIMARY KEY,
  mandatory INTEGER DEFAULT 0,
  recommended INTEGER DEFAULT 0,
  optional INTEGER DEFAULT 0,
  na INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS glossary (
  id SERIAL PRIMARY KEY,
  term TEXT NOT NULL,
  full_name TEXT,
  category TEXT,
  technical_def TEXT,
  layman_def TEXT,
  source TEXT NOT NULL DEFAULT 'seed', -- seed | content-studio
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS module_progress (
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  module_id TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'todo', -- todo | active | done | skipped
  pct INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, module_id)
);

CREATE TABLE IF NOT EXISTS quiz_attempts (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  module_id TEXT NOT NULL,
  answers JSONB NOT NULL,
  score INTEGER NOT NULL,
  total INTEGER NOT NULL,
  taken_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS diagnostic_results (
  user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  answers JSONB NOT NULL,
  scores JSONB NOT NULL,
  taken_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS final_exam_attempts (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  answers JSONB NOT NULL,
  flags JSONB,
  score INTEGER NOT NULL,
  total INTEGER NOT NULL,
  passed BOOLEAN NOT NULL,
  taken_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS weekly_test_attempts (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  week_id TEXT NOT NULL,
  answers JSONB NOT NULL,
  score INTEGER NOT NULL,
  total INTEGER NOT NULL,
  taken_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS documents (
  id SERIAL PRIMARY KEY,
  uploaded_by INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  filename TEXT NOT NULL,
  mime TEXT,
  size_bytes INTEGER,
  storage_path TEXT NOT NULL,
  raw_text TEXT,
  status TEXT NOT NULL DEFAULT 'queued', -- queued | parsed | failed
  uploaded_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS content_extractions (
  id SERIAL PRIMARY KEY,
  document_ids INTEGER[] NOT NULL,
  target TEXT NOT NULL, -- library | toolkit | dictionary | assessment
  summary TEXT,
  items JSONB NOT NULL,
  cautions JSONB,
  mode TEXT NOT NULL, -- ai | heuristic
  status TEXT NOT NULL DEFAULT 'draft', -- draft | published
  created_by INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS published_content (
  id SERIAL PRIMARY KEY,
  extraction_id INTEGER REFERENCES content_extractions(id) ON DELETE SET NULL,
  target TEXT NOT NULL,
  title TEXT NOT NULL,
  phase INTEGER,
  body JSONB NOT NULL,
  published_by INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  published_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS chat_messages (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  scope TEXT NOT NULL DEFAULT 'ask', -- ask | bubble
  role TEXT NOT NULL, -- user | aritra
  text TEXT NOT NULL,
  sources JSONB,
  mode TEXT, -- ai | heuristic
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_chat_user_scope ON chat_messages(user_id, scope, created_at);
CREATE INDEX IF NOT EXISTS idx_module_progress_user ON module_progress(user_id);
