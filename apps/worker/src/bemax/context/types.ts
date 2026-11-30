import type { MemoryNode } from "../memory-graph/types.js";

export interface ContextWindow {
  memories: MemoryNode[];
  evidence: MemoryNode[];
  totalItems: number;
}

export interface ContextRequest {
  query: string;
  maxItems?: number;
}
