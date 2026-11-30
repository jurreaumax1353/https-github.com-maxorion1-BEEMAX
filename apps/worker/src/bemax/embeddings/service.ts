import type { EmbeddingRepository, MemoryEmbedding, RankedMemory } from "./types.js";
import type { EmbeddingProvider } from "./provider.js";
import { validateEmbedding } from "../retrieval/embeddings.js";
import { EmbeddingRanker } from "./ranking.js";

/** Creates, stores, and ranks embeddings. Both indexing and retrieval remain owner-scoped. */
export class EmbeddingService {
  private readonly ranker = new EmbeddingRanker();

  constructor(private readonly provider: EmbeddingProvider, private readonly repository: EmbeddingRepository) {}

  async index(memoryId: string, text: string, ownerId: string): Promise<void> {
    if (!memoryId.trim() || !ownerId.trim()) throw new Error("Memory and owner IDs are required");
    const embedding = validateEmbedding(await this.provider.embed(text));
    const now = new Date().toISOString();
    const existing = await this.repository.get(memoryId, ownerId);
    const memory: MemoryEmbedding = { memoryId, ownerId, embedding,
      createdAt: existing?.createdAt ?? now, updatedAt: now };
    await this.repository.save(memory);
  }

  async search(query: string, ownerId: string, limit = 20): Promise<RankedMemory[]> {
    if (!ownerId.trim()) throw new Error("Owner identity is required");
    const normalized = query.trim();
    if (!normalized) return [];
    const queryEmbedding = validateEmbedding(await this.provider.embed(normalized));
    const memories = await this.repository.all(ownerId, 5_000);
    return this.ranker.rank(queryEmbedding, memories)
      .slice(0, Math.max(1, Math.min(Math.floor(limit), 100)));
  }
}
