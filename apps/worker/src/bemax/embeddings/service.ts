import type { EmbeddingRepository } from "./types.js";
import type { MemoryNode } from "../memory-graph/types.js";
import { validateEmbedding } from "../retrieval/embeddings.js";
import type { EmbeddingProvider } from "./provider.js";
import { VectorSearch } from "./vector-search.js";

export interface RankedMemory { memory: MemoryNode; score: number }

/** Generates vectors at consolidation time and retrieves owner-scoped semantic neighbors. */
export class EmbeddingService {
  private readonly vectorSearch = new VectorSearch();
  constructor(private readonly provider: EmbeddingProvider, private readonly repository: EmbeddingRepository) {}

  async index(memory: MemoryNode): Promise<void> {
    const vector = validateEmbedding(await this.provider.embed(`${memory.label}\n${memory.content}`));
    await this.repository.save(memory.id, memory.ownerId, vector);
  }

  async search(query: string, ownerId: string, limit = 20): Promise<RankedMemory[]> {
    if (!ownerId.trim()) throw new Error("Owner identity is required");
    const queryVector = validateEmbedding(await this.provider.embed(query));
    const candidates = await this.repository.all(ownerId, 5_000);
    return this.vectorSearch.rank(queryVector, candidates.map(({ memoryId, embedding }) => ({ id: memoryId, embedding })))
      .slice(0, Math.max(1, Math.min(Math.floor(limit), 100)))
      .map(({ id, score }) => {
        const candidate = candidates.find((item) => item.memoryId === id);
        if (!candidate?.memory) return null;
        return { memory: candidate.memory, score };
      }).filter((item): item is RankedMemory => item !== null);
  }
}
