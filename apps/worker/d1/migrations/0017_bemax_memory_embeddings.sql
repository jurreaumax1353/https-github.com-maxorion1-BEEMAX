CREATE TABLE IF NOT EXISTS memory_embeddings (
  memory_id TEXT PRIMARY KEY REFERENCES bemax_memory_nodes(id) ON DELETE CASCADE,
  embedding TEXT NOT NULL,
  model TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS memory_embeddings_updated ON memory_embeddings(updated_at DESC);
