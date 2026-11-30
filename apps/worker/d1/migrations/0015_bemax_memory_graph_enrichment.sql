-- Enriches the initial BEMAX graph schema with the brief memory kind and confidence.
-- Rebuild both tables to preserve the edge foreign keys while extending the node constraint.
CREATE TABLE bemax_memory_nodes_v2 (
  id TEXT PRIMARY KEY,
  owner_id TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('conversation', 'evidence', 'decision', 'task', 'portfolio', 'entity', 'risk', 'opportunity', 'brief')),
  label TEXT NOT NULL,
  content TEXT NOT NULL,
  created_at TEXT NOT NULL,
  metadata TEXT,
  confidence REAL NOT NULL DEFAULT 0.5 CHECK (confidence >= 0 AND confidence <= 1)
);
INSERT INTO bemax_memory_nodes_v2 (id, owner_id, type, label, content, created_at, metadata)
  SELECT id, owner_id, type, label, content, created_at, metadata FROM bemax_memory_nodes;

CREATE TABLE bemax_memory_edges_v2 (
  id TEXT PRIMARY KEY,
  owner_id TEXT NOT NULL,
  source_id TEXT NOT NULL REFERENCES bemax_memory_nodes_v2(id) ON DELETE CASCADE,
  target_id TEXT NOT NULL REFERENCES bemax_memory_nodes_v2(id) ON DELETE CASCADE,
  relation TEXT NOT NULL,
  created_at TEXT NOT NULL,
  UNIQUE(owner_id, source_id, target_id, relation)
);
INSERT INTO bemax_memory_edges_v2 (id, owner_id, source_id, target_id, relation, created_at)
  SELECT id, owner_id, source_id, target_id, relation, created_at FROM bemax_memory_edges;

DROP TABLE bemax_memory_edges;
DROP TABLE bemax_memory_nodes;
ALTER TABLE bemax_memory_nodes_v2 RENAME TO bemax_memory_nodes;
ALTER TABLE bemax_memory_edges_v2 RENAME TO bemax_memory_edges;

CREATE INDEX bemax_memory_nodes_owner_created ON bemax_memory_nodes(owner_id, created_at DESC);
CREATE INDEX bemax_memory_nodes_owner_type ON bemax_memory_nodes(owner_id, type);
CREATE INDEX bemax_memory_edges_owner_source ON bemax_memory_edges(owner_id, source_id);
CREATE INDEX bemax_memory_edges_owner_target ON bemax_memory_edges(owner_id, target_id);
