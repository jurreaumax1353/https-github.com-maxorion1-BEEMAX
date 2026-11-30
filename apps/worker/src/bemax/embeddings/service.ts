import type { EmbeddingRepository, EmbeddingProvider } from "./types.js";
import { validateEmbedding } from "../retrieval/embeddings.js";
import { VectorSearch } from "./vector-search.js";

export class EmbeddingService {
  private readonly vectorSearch = new VectorSearch();

  constructor(private readonly provider: EmbeddingProvider, private readonly repository: EmbeddingRepository) {}

  async index(memoryId: string, ownerId: string, text: string): Promise<void> {
    if (!ownerId.trim() || !memoryId.trim()) throw new Error("Memory and owner IDs are required");
    const embedding = validateEmbedding(await this.provider.embed(text));
    await this.repository.save(memoryId, ownerId, embedding);
  }

  async search(query: string, ownerId: string, limit = 20): Promise<Array<{ memoryId: string; score: number }>> {
    if (!ownerId.trim()) throw new Error("Owner identity is required");
    const queryEmbedding = validateEmbedding(await this.provider.embed(query));
    const memories = await this.repository.all(ownerId);
    return this.vectorSearch.rank(queryEmbedding, memories.map(({ memoryId, embedding }) => ({ id: memoryId, embedding })))
      .slice(0, Math.max(1, Math.min(Math.floor(limit), 100)))
      .map(({ id: memoryId, score }) => ({ memoryId, score }));
  }
}
