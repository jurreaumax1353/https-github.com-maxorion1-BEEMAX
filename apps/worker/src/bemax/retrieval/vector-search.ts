import type { EmbeddingProvider } from "./embeddings.js";
import { validateEmbedding } from "./embeddings.js";
import type { MemoryNode, MemoryNodeType } from "../memory-graph/types.js";

interface VectorCandidate {
  memory_id: string;
  embedding: string;
  id: string;
  owner_id: string;
  type: MemoryNodeType;
  label: string;
  content: string;
  created_at: string;
  metadata: string | null;
}

export class VectorSearch {
  constructor(private readonly db: D1Database, private readonly provider: EmbeddingProvider) {}

  similarity(a: number[], b: number[]): number {
    if (a.length === 0 || a.length !== b.length) return 0;
    let dot = 0;
    let aMagnitude = 0;
    let bMagnitude = 0;
    for (let i = 0; i < a.length; i += 1) {
      const left = a[i]!;
      const right = b[i]!;
      dot += left * right;
      aMagnitude += left * left;
      bMagnitude += right * right;
    }
    if (aMagnitude === 0 || bMagnitude === 0) return 0;
    const score = dot / (Math.sqrt(aMagnitude) * Math.sqrt(bMagnitude));
    return Number.isFinite(score) ? score : 0;
  }

  async index(memory: MemoryNode): Promise<void> {
    const embedding = validateEmbedding(await this.provider.embed(`${memory.label}\n${memory.content}`));
    const serialized = JSON.stringify(embedding);
    await this.db.prepare(
      "INSERT INTO memory_embeddings (memory_id, embedding, model, updated_at) SELECT ?, ?, ?, ? WHERE EXISTS (SELECT 1 FROM bemax_memory_nodes WHERE id = ? AND owner_id = ?) ON CONFLICT(memory_id) DO UPDATE SET embedding = excluded.embedding, model = excluded.model, updated_at = excluded.updated_at",
    ).bind(memory.id, serialized, this.provider.constructor.name, new Date().toISOString(), memory.id, memory.ownerId).run();
  }

  async search(query: string, ownerId: string, limit = 20): Promise<MemoryNode[]> {
    const normalized = query.trim().slice(0, 20_000);
    if (!normalized || !ownerId.trim()) return [];
    const queryVector = validateEmbedding(await this.provider.embed(normalized));
    const boundedLimit = Math.max(1, Math.min(Math.floor(limit), 100));
    const rows = await this.db.prepare(
      "SELECT e.memory_id, e.embedding, n.id, n.owner_id, n.type, n.label, n.content, n.created_at, n.metadata FROM memory_embeddings e INNER JOIN bemax_memory_nodes n ON n.id = e.memory_id WHERE n.owner_id = ? ORDER BY e.updated_at DESC LIMIT 1000",
    ).bind(ownerId).all<VectorCandidate>();
    const ranked = (rows.results ?? []).flatMap((row) => {
      try {
        const vector = validateEmbedding(JSON.parse(row.embedding) as number[]);
        if (vector.length !== queryVector.length) return [];
        return [{ node: this.toNode(row), score: this.similarity(queryVector, vector) }];
      } catch {
        return [];
      }
    }).sort((a, b) => b.score - a.score || a.node.id.localeCompare(b.node.id));
    return ranked.slice(0, boundedLimit).map(({ node }) => node);
  }

  private toNode(row: VectorCandidate): MemoryNode {
    return { id: row.id, ownerId: row.owner_id, type: row.type, label: row.label, content: row.content,
      createdAt: row.created_at, metadata: row.metadata ? JSON.parse(row.metadata) as Record<string, unknown> : undefined };
  }
}
