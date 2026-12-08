CREATE TABLE IF NOT EXISTS bemax_command_proposals (
  id TEXT PRIMARY KEY,
  actor_id TEXT NOT NULL,
  tool_id TEXT NOT NULL,
  input_json TEXT NOT NULL,
  input_hash TEXT NOT NULL,
  snapshot_json TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('pending','executing','completed','failed','expired')),
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  result_json TEXT
);
CREATE INDEX IF NOT EXISTS bemax_command_proposals_actor_created
  ON bemax_command_proposals(actor_id, created_at DESC);
CREATE TABLE IF NOT EXISTS bemax_command_events (
  id TEXT PRIMARY KEY,
  proposal_id TEXT,
  actor_id TEXT NOT NULL,
  tool_id TEXT NOT NULL,
  event_type TEXT NOT NULL,
  details_json TEXT NOT NULL,
  created_at TEXT NOT NULL,
  FOREIGN KEY (proposal_id) REFERENCES bemax_command_proposals(id)
);
CREATE INDEX IF NOT EXISTS bemax_command_events_actor_created
  ON bemax_command_events(actor_id, created_at DESC);
