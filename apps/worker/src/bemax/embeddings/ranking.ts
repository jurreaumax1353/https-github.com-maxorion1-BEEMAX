import type { MemoryEmbedding, RankedMemory } from "./types.js";
import { VectorSearch } from "./vector-search.js";

export class EmbeddingRanker {
  private readonly vectors = new VectorSearch();

  rank(queryEmbedding: number[], memories: MemoryEmbedding[]): RankedMemory[] {
    return this.vectors.rank(queryEmbedding, memories.map((memory) => ({ id: memory.memoryId, embedding: memory.embedding })))
      .map(({ id, score }) => ({ memoryId: id, score }));
  }
}
