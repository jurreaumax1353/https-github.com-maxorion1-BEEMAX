import type { EmbeddingRepository } from "../embeddings/types.js";
import type { MemoryNode } from "../memory-graph/types.js";
import type { EmbeddingProvider } from "../embeddings/provider.js";
import { validateEmbedding } from "../retrieval/embeddings.js";

/** Generates and stores vectors after consolidated memories have been persisted. */
export class ConsolidationEmbeddingIndexer {
  constructor(private readonly provider: EmbeddingProvider, private readonly repository: EmbeddingRepository) {}

  async index(memories: MemoryNode[]): Promise<void> {
    for (const memory of memories) {
      const embedding = validateEmbedding(await this.provider.embed(`${memory.label}\n${memory.content}`));
      const now = new Date().toISOString();
      const existing = await this.repository.get(memory.id, memory.ownerId);
      await this.repository.save({ memoryId: memory.id, ownerId: memory.ownerId, embedding,
        createdAt: existing?.createdAt ?? now, updatedAt: now });
    }
  }
}
