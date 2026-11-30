import type { MemoryNodeType } from "../memory-graph/types.js";
import { validateEmbedding } from "../retrieval/embeddings.js";
import type { EmbeddingRepository, MemoryEmbedding } from "./types.js";

interface EmbeddingRow {
  memory_id: string;
  owner_id: string;
  embedding: string;
  created_at: string;
  updated_at: string;
}

/** Owner-scoped persistence using the BEMAX memory graph as the source of ownership. */
export class D1EmbeddingRepository implements EmbeddingRepository {
  constructor(private readonly db: D1Database) {}

  async save(memory: MemoryEmbedding): Promise<void> {
    if (!memory.ownerId.trim() || !memory.memoryId.trim()) throw new Error("Memory and owner IDs are required");
    const embedding = JSON.stringify(validateEmbedding(memory.embedding));
    await this.db.prepare(
      `INSERT INTO memory_embeddings (memory_id, embedding, model, created_at, updated_at)
       SELECT ?, ?, 'external', ?, ?
       WHERE EXISTS (SELECT 1 FROM bemax_memory_nodes WHERE id = ? AND owner_id = ?)
       ON CONFLICT(memory_id) DO UPDATE SET embedding = excluded.embedding, updated_at = excluded.updated_at
       WHERE EXISTS (SELECT 1 FROM bemax_memory_nodes WHERE id = ? AND owner_id = ?)`,
    ).bind(memory.memoryId, embedding, memory.createdAt, memory.updatedAt, memory.memoryId, memory.ownerId,
      memory.memoryId, memory.ownerId).run();
  }

  async get(memoryId: string, ownerId: string): Promise<MemoryEmbedding | null> {
    const row = await this.db.prepare(
      `SELECT e.memory_id, n.owner_id, e.embedding, e.created_at, e.updated_at
       FROM memory_embeddings e INNER JOIN bemax_memory_nodes n ON n.id = e.memory_id
       WHERE e.memory_id = ? AND n.owner_id = ?`,
    ).bind(memoryId, ownerId).first<EmbeddingRow>();
    return row ? this.toMemoryEmbedding(row) : null;
  }

  async all(ownerId: string, limit = 1_000): Promise<MemoryEmbedding[]> {
    if (!ownerId.trim()) throw new Error("Owner identity is required");
    const boundedLimit = Math.max(1, Math.min(Math.floor(limit), 5_000));
    const result = await this.db.prepare(
      `SELECT e.memory_id, n.owner_id, e.embedding, e.created_at, e.updated_at
       FROM memory_embeddings e INNER JOIN bemax_memory_nodes n ON n.id = e.memory_id
       WHERE n.owner_id = ? ORDER BY e.updated_at DESC, e.memory_id LIMIT ?`,
    ).bind(ownerId, boundedLimit).all<EmbeddingRow>();
    return (result.results ?? []).map((row) => this.toMemoryEmbedding(row));
  }

  private toMemoryEmbedding(row: EmbeddingRow): MemoryEmbedding {
    return { memoryId: row.memory_id, ownerId: row.owner_id,
      embedding: validateEmbedding(JSON.parse(row.embedding) as number[]),
      createdAt: row.created_at, updatedAt: row.updated_at };
  }
}
