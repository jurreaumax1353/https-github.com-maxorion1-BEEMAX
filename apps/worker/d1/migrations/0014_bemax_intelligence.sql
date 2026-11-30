CREATE TABLE IF NOT EXISTS bemax_conversations (
  id TEXT PRIMARY KEY,
  owner_id TEXT NOT NULL,
  title TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS bemax_conversations_owner_updated ON bemax_conversations(owner_id, updated_at DESC);

CREATE TABLE IF NOT EXISTS bemax_messages (
  id TEXT PRIMARY KEY,
  conversation_id TEXT NOT NULL REFERENCES bemax_conversations(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('system', 'user', 'assistant')),
  content TEXT NOT NULL,
  created_at TEXT NOT NULL,
  metadata TEXT
);
CREATE INDEX IF NOT EXISTS bemax_messages_conversation_created ON bemax_messages(conversation_id, created_at);

CREATE TABLE IF NOT EXISTS bemax_memory_nodes (
  id TEXT PRIMARY KEY,
  owner_id TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('conversation', 'evidence', 'decision', 'task', 'portfolio', 'entity', 'risk', 'opportunity')),
  label TEXT NOT NULL,
  content TEXT NOT NULL,
  created_at TEXT NOT NULL,
  metadata TEXT
);
CREATE INDEX IF NOT EXISTS bemax_memory_nodes_owner_created ON bemax_memory_nodes(owner_id, created_at DESC);
CREATE INDEX IF NOT EXISTS bemax_memory_nodes_owner_type ON bemax_memory_nodes(owner_id, type);

CREATE TABLE IF NOT EXISTS bemax_memory_edges (
  id TEXT PRIMARY KEY,
  owner_id TEXT NOT NULL,
  source_id TEXT NOT NULL REFERENCES bemax_memory_nodes(id) ON DELETE CASCADE,
  target_id TEXT NOT NULL REFERENCES bemax_memory_nodes(id) ON DELETE CASCADE,
  relation TEXT NOT NULL,
  created_at TEXT NOT NULL,
  UNIQUE(owner_id, source_id, target_id, relation)
);
CREATE INDEX IF NOT EXISTS bemax_memory_edges_owner_source ON bemax_memory_edges(owner_id, source_id);
CREATE INDEX IF NOT EXISTS bemax_memory_edges_owner_target ON bemax_memory_edges(owner_id, target_id);
