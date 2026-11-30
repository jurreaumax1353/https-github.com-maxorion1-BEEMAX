import type { MemoryNode } from "../memory-graph/types.js";
import type { EmbeddingProvider } from "../retrieval/embeddings.js";

export interface MemoryEmbedding {
  memoryId: string;
  embedding: number[];
  updatedAt: string;
}

export interface EmbeddingRepository {
  save(memoryId: string, ownerId: string, embedding: number[]): Promise<void>;
  get(memoryId: string, ownerId: string): Promise<number[] | null>;
  all(ownerId: string, limit?: number): Promise<Array<{ memoryId: string; embedding: number[]; memory?: MemoryNode }>>;
}

export type { EmbeddingProvider };
