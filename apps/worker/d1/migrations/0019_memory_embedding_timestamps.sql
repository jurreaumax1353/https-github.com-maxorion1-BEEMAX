-- Add creation timestamps to the existing embeddings table without replacing its model metadata.
ALTER TABLE memory_embeddings ADD COLUMN created_at TEXT NOT NULL DEFAULT '';
UPDATE memory_embeddings SET created_at = updated_at WHERE created_at = '';
CREATE INDEX IF NOT EXISTS idx_memory_embeddings_memory_id ON memory_embeddings(memory_id);
