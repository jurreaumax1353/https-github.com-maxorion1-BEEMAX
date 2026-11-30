import type { EmbeddingProvider } from "./provider.js";
import type { MemoryNode } from "../memory-graph/types.js";

export interface MemoryEmbedding {
  memoryId: string;
  /** Owner scope is required by the D1 adapter to prevent cross-tenant vector retrieval. */
  ownerId: string;
  embedding: number[];
  createdAt: string;
  updatedAt: string;
}

export interface RankedMemory {
  memoryId: string;
  score: number;
  memory?: MemoryNode;
}

export interface EmbeddingRepository {
  save(memory: MemoryEmbedding): Promise<void>;
  get(memoryId: string, ownerId: string): Promise<MemoryEmbedding | null>;
  all(ownerId: string, limit?: number): Promise<MemoryEmbedding[]>;
}

export type { EmbeddingProvider };
