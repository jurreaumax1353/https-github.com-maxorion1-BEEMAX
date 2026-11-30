CREATE TABLE IF NOT EXISTS governance_audit_events (
  id TEXT PRIMARY KEY,
  actor_id TEXT NOT NULL,
  action TEXT NOT NULL,
  resource_id TEXT NOT NULL,
  outcome TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS governance_audit_resource_created ON governance_audit_events(resource_id, created_at DESC);
CREATE TABLE IF NOT EXISTS mesh_transfer_events (
  id TEXT PRIMARY KEY,
  source_icv TEXT NOT NULL,
  target_icv TEXT NOT NULL,
  task_id TEXT NOT NULL,
  success INTEGER NOT NULL CHECK (success IN (0,1)),
  latency_ms INTEGER NOT NULL,
  utility_score REAL NOT NULL,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS manifold_patterns (
  id TEXT PRIMARY KEY,
  insight TEXT NOT NULL,
  source_domains TEXT NOT NULL,
  source_icvs TEXT NOT NULL,
  confidence REAL NOT NULL,
  novelty REAL NOT NULL,
  utility REAL NOT NULL,
  state TEXT NOT NULL CHECK (state IN ('quarantined','validated','promoted','rejected')),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS manifold_patterns_state_created ON manifold_patterns(state, created_at DESC);
