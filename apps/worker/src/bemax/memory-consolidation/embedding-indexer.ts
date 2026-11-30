import type { EmbeddingRepository } from "../embeddings/types.js";
import type { MemoryNode } from "../memory-graph/types.js";
import type { EmbeddingProvider } from "../embeddings/provider.js";
import { validateEmbedding } from "../retrieval/embeddings.js";

/** Optional embedding step for persisted consolidation results. */
export class ConsolidationEmbeddingIndexer {
  constructor(private readonly provider: EmbeddingProvider, private readonly repository: EmbeddingRepository) {}

  async index(memories: MemoryNode[]): Promise<void> {
    for (const memory of memories) {
      const embedding = validateEmbedding(await this.provider.embed(`${memory.label}\n${memory.content}`));
      await this.repository.save(memory.id, memory.ownerId, embedding);
    }
  }
}
