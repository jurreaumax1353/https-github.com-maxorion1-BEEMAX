import type { MemoryNode, MemoryNodeType } from "../memory-graph/types.js";
import type { MemoryRepository } from "./repository.js";

interface MemoryRow {
  id: string; owner_id: string; type: MemoryNodeType; label: string; content: string;
  created_at: string; metadata: string | null;
}

/** Owner-scoped D1 implementation of the memory retrieval contract. */
export class D1MemoryRepository implements MemoryRepository {
  constructor(private readonly db: D1Database) {}

  async search(query: string, ownerId: string, limit = 50): Promise<MemoryNode[]> {
    const normalized = query.trim().slice(0, 200);
    if (!normalized) return [];
    const boundedLimit = Math.max(1, Math.min(Math.floor(limit), 100));
    const pattern = `%${normalized.replace(/[\\%_]/g, "\\$&")}%`;
    const result = await this.db.prepare(
      "SELECT id, owner_id, type, label, content, created_at, metadata FROM bemax_memory_nodes WHERE owner_id = ? AND (label LIKE ? ESCAPE '\\' OR content LIKE ? ESCAPE '\\') ORDER BY created_at DESC LIMIT ?",
    ).bind(ownerId, pattern, pattern, boundedLimit).all<MemoryRow>();
    return (result.results ?? []).map((row) => this.toNode(row));
  }

  async getById(id: string, ownerId: string): Promise<MemoryNode | null> {
    const row = await this.db.prepare(
      "SELECT id, owner_id, type, label, content, created_at, metadata FROM bemax_memory_nodes WHERE id = ? AND owner_id = ?",
    ).bind(id, ownerId).first<MemoryRow>();
    return row ? this.toNode(row) : null;
  }

  async save(memory: MemoryNode): Promise<void> {
    const metadata = JSON.stringify({ ...(memory.metadata ?? {}), confidence: memory.metadata?.confidence ?? 0.5 });
    await this.db.prepare(
      "INSERT INTO bemax_memory_nodes (id, owner_id, type, label, content, created_at, metadata) VALUES (?, ?, ?, ?, ?, ?, ?) ON CONFLICT(id) DO NOTHING",
    ).bind(memory.id, memory.ownerId, memory.type, memory.label.slice(0, 200), memory.content.slice(0, 100_000), memory.createdAt, metadata).run();
  }

  private toNode(row: MemoryRow): MemoryNode {
    return { id: row.id, ownerId: row.owner_id, type: row.type, label: row.label, content: row.content,
      createdAt: row.created_at, metadata: row.metadata ? JSON.parse(row.metadata) as Record<string, unknown> : undefined };
  }
}
