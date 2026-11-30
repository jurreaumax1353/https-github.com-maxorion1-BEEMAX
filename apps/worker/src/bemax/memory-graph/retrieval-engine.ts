import type { MemoryNodeType } from "./types.js";

export interface MemoryGraphNode {
  id: string;
  type: MemoryNodeType;
  title: string;
  summary: string;
  confidence: number;
}

export interface MemoryGraphEdge {
  source: string;
  target: string;
  relationship: "supports" | "contradicts" | "influences";
}

export interface MemoryGraphSnapshot {
  nodes: MemoryGraphNode[];
  edges: MemoryGraphEdge[];
}

/** Deterministic keyword retrieval for an in-memory graph snapshot. */
export class RetrievalEngine {
  retrieve(graph: MemoryGraphSnapshot, query: string): MemoryGraphNode[] {
    const terms = query.toLocaleLowerCase().trim().split(/\s+/).filter(Boolean);
    if (!terms.length) return [];
    return graph.nodes.filter((node) => {
      const searchable = `${node.title}\n${node.summary}`.toLocaleLowerCase();
      return terms.some((term) => searchable.includes(term));
    }).sort((a, b) => b.confidence - a.confidence);
  }
}
