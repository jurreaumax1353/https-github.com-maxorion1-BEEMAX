import type { MemoryGraph } from "./graph.js";
import type { MemoryNode, MemoryNodeType } from "./types.js";

export interface MemorySearchOptions { ownerId: string; query: string; types?: MemoryNodeType[]; limit?: number }

/** Bounded keyword retrieval baseline; the storage interface can later be replaced by vector or hybrid search. */
export class MemoryRetriever {
  constructor(private readonly db: D1Database, private readonly graph: MemoryGraph) {}

  async search(options: MemorySearchOptions): Promise<MemoryNode[]> {
    const query = options.query.trim().slice(0, 200);
    if (!query) return [];
    const limit = Math.max(1, Math.min(Math.floor(options.limit ?? 20), 100));
    const pattern = `%${query.replace(/[\\%_]/g, "\\$&")}%`;
    const types = options.types?.slice(0, 8);
    const typeClause = types?.length ? ` AND type IN (${types.map(() => "?").join(",")})` : "";
    const result = await this.db.prepare(
      `SELECT id, owner_id, type, label, content, created_at, metadata FROM bemax_memory_nodes WHERE owner_id = ? AND (label LIKE ? ESCAPE '\\' OR content LIKE ? ESCAPE '\\')${typeClause} ORDER BY created_at DESC LIMIT ?`,
    ).bind(options.ownerId, pattern, pattern, ...(types ?? []), limit).all<{ id: string; owner_id: string; type: MemoryNodeType; label: string; content: string; created_at: string; metadata: string | null }>();
    const nodes = (result.results ?? []).map((row) => ({
      id: row.id, ownerId: row.owner_id, type: row.type, label: row.label, content: row.content, createdAt: row.created_at,
      metadata: row.metadata ? JSON.parse(row.metadata) as Record<string, unknown> : undefined,
    }));
    // Graph service is retained here as the retrieval boundary for future graph-aware ranking.
    void this.graph;
    return nodes;
  }
}
