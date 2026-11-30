-- Durable approval records for BEMAX tool execution. Inputs and decisions remain auditable.
CREATE TABLE IF NOT EXISTS bemax_tool_approvals (
  id TEXT PRIMARY KEY,
  tool_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  input_json TEXT NOT NULL,
  requires_approval INTEGER NOT NULL CHECK (requires_approval IN (0, 1)),
  status TEXT NOT NULL CHECK (status IN ('pending', 'approved', 'rejected')),
  approved_by TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS bemax_tool_approvals_user_created ON bemax_tool_approvals(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS bemax_tool_approvals_status_created ON bemax_tool_approvals(status, created_at DESC);
