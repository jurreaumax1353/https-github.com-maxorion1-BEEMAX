import type { MemoryNode } from "../memory-graph/types.js";
import type { MemoryRepository } from "./repository.js";
import type { VectorSearch } from "./vector-search.js";

export class MemoryRetrievalService {
  constructor(private readonly repository: MemoryRepository, private readonly vectorSearch?: VectorSearch) {}

  async retrieve(query: string, ownerId: string, limit?: number): Promise<MemoryNode[]> {
    if (!ownerId.trim()) throw new Error("Owner identity is required");
    if (this.vectorSearch) {
      const vectorResults = await this.vectorSearch.search(query, ownerId, limit);
      if (vectorResults.length) return vectorResults;
    }
    return this.repository.search(query, ownerId, limit);
  }

  getById(id: string, ownerId: string): Promise<MemoryNode | null> {
    return this.repository.getById(id, ownerId);
  }

  async save(memory: MemoryNode): Promise<void> {
    await this.repository.save(memory);
    if (this.vectorSearch) await this.vectorSearch.index(memory);
  }
}
