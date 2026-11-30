import type { MemoryNode } from "../memory-graph/types.js";
import type { MemoryRepository } from "./repository.js";

export class MemoryRetrievalService {
  constructor(private readonly repository: MemoryRepository) {}

  retrieve(query: string, ownerId: string, limit?: number): Promise<MemoryNode[]> {
    if (!ownerId.trim()) throw new Error("Owner identity is required");
    return this.repository.search(query, ownerId, limit);
  }

  getById(id: string, ownerId: string): Promise<MemoryNode | null> {
    return this.repository.getById(id, ownerId);
  }

  save(memory: MemoryNode): Promise<void> {
    return this.repository.save(memory);
  }
}
