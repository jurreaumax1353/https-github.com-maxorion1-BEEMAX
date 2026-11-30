import type { MemoryNode } from "../memory-graph/types.js";

export interface EmbeddingProvider {
  embed(text: string): Promise<number[]>;
}

export interface EmbeddingRecord {
  memoryId: string;
  embedding: number[];
}

/** Rejects empty, non-finite, and excessively large embedding vectors before persistence or scoring. */
export function validateEmbedding(vector: number[]): number[] {
  if (!Array.isArray(vector) || vector.length === 0 || vector.length > 16_384 ||
    !vector.every((value) => typeof value === "number" && Number.isFinite(value))) {
    throw new Error("Embedding must be a non-empty finite numeric vector");
  }
  return vector;
}

export interface EmbeddableMemory extends MemoryNode {
  // Memory node schema remains provider-agnostic; embeddings are stored separately.
}
