CREATE TABLE IF NOT EXISTS budget_presets (
  id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL,
  label TEXT NOT NULL,
  runs_per_month INTEGER NOT NULL DEFAULT 2000,
  steps_per_run INTEGER NOT NULL DEFAULT 6,
  billing_cycle TEXT NOT NULL DEFAULT 'annual',
  slugs_json TEXT NOT NULL,
  created_at INTEGER NOT NULL DEFAULT (unixepoch()),
  updated_at INTEGER NOT NULL DEFAULT (unixepoch())
);
CREATE INDEX IF NOT EXISTS idx_presets_account_updated ON budget_presets(account_id, updated_at DESC);
