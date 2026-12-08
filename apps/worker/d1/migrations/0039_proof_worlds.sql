CREATE TABLE proof_worlds (
  id TEXT PRIMARY KEY,
  owner_id TEXT NOT NULL,
  request_key TEXT NOT NULL,
  world_name TEXT NOT NULL,
  player_name TEXT NOT NULL,
  version INTEGER NOT NULL DEFAULT 0,
  state_json TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(owner_id, request_key)
);
CREATE INDEX proof_worlds_owner ON proof_worlds(owner_id, updated_at DESC);
