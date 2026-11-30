import type { MemoryNode, MemoryNodeType } from "../memory-graph/types.js";
import { validateEmbedding } from "../retrieval/embeddings.js";
import type { EmbeddingRepository } from "./types.js";

interface EmbeddingRow {
  memory_id: string;
  embedding: string;
  updated_at: string;
  id?: string;
  owner_id?: string;
  type?: MemoryNodeType;
  label?: string;
  content?: string;
  created_at?: string;
  metadata?: string | null;
}

/** Owner-scoped persistence for vectors using the existing memory_embeddings migration. */
export class D1EmbeddingRepository implements EmbeddingRepository {
  constructor(private readonly db: D1Database) {}

  async save(memoryId: string, ownerId: string, embedding: number[]): Promise<void> {
    const vector = JSON.stringify(validateEmbedding(embedding));
    const now = new Date().toISOString();
    await this.db.prepare(
      "INSERT INTO memory_embeddings (memory_id, embedding, model, updated_at) SELECT ?, ?, 'external', ? WHERE EXISTS (SELECT 1 FROM bemax_memory_nodes WHERE id = ? AND owner_id = ?) ON CONFLICT(memory_id) DO UPDATE SET embedding = excluded.embedding, updated_at = excluded.updated_at",
    ).bind(memoryId, vector, now, memoryId, ownerId).run();
  }

  async get(memoryId: string, ownerId: string): Promise<number[] | null> {
    const row = await this.db.prepare(
      "SELECT e.embedding FROM memory_embeddings e INNER JOIN bemax_memory_nodes n ON n.id = e.memory_id WHERE e.memory_id = ? AND n.owner_id = ?",
    ).bind(memoryId, ownerId).first<{ embedding: string }>();
    if (!row) return null;
    return validateEmbedding(JSON.parse(row.embedding) as number[]);
  }

  async all(ownerId: string, limit = 1_000): Promise<Array<{ memoryId: string; embedding: number[]; memory?: MemoryNode }>> {
    const boundedLimit = Math.max(1, Math.min(Math.floor(limit), 5_000));
    const result = await this.db.prepare(
      "SELECT e.memory_id, e.embedding, n.id, n.owner_id, n.type, n.label, n.content, n.created_at, n.metadata FROM memory_embeddings e INNER JOIN bemax_memory_nodes n ON n.id = e.memory_id WHERE n.owner_id = ? ORDER BY e.updated_at DESC, e.memory_id LIMIT ?",
    ).bind(ownerId, boundedLimit).all<EmbeddingRow>();
    return (result.results ?? []).map((row) => ({
      memoryId: row.memory_id,
      embedding: validateEmbedding(JSON.parse(row.embedding) as number[]),
      memory: row.id ? {
        id: row.id,
        ownerId: row.owner_id!,
        type: row.type!,
        label: row.label!,
        content: row.content!,
        createdAt: row.created_at!,
        metadata: row.metadata ? JSON.parse(row.metadata) as Record<string, unknown> : undefined,
      } : undefined,
    }));
  }
}
