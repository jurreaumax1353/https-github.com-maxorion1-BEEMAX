import type { MemoryNode } from "../memory-graph/types.js";

function confidence(memory: MemoryNode): number {
  const value = memory.metadata?.confidence;
  return typeof value === "number" && Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : 0.5;
}

export class ContextRanker {
  rank(memories: MemoryNode[], query: string): MemoryNode[] {
    const q = query.toLocaleLowerCase().trim();
    return [...memories].sort((a, b) => {
      const aScore = (a.label.toLocaleLowerCase().includes(q) ? 2 : 0) +
        (a.content.toLocaleLowerCase().includes(q) ? 1 : 0) + confidence(a);
      const bScore = (b.label.toLocaleLowerCase().includes(q) ? 2 : 0) +
        (b.content.toLocaleLowerCase().includes(q) ? 1 : 0) + confidence(b);
      return bScore - aScore || a.id.localeCompare(b.id);
    });
  }
}

export interface RankedEvidence {
  id: string;
  type: MemoryNode["type"];
  title: string;
  summary: string;
  confidence: number;
  relevance: number;
}

export function rankEvidence(query: string, nodes: MemoryNode[]): RankedEvidence[] {
  const queryTerms = new Set(query.toLocaleLowerCase().match(/[\p{L}\p{N}]{2,}/gu) ?? []);
  return nodes.map((node) => {
    const terms = new Set(`${node.label} ${node.content}`.toLocaleLowerCase().match(/[\p{L}\p{N}]{2,}/gu) ?? []);
    const relevance = queryTerms.size ? [...queryTerms].filter((term) => terms.has(term)).length / queryTerms.size : 0;
    return { id: node.id, type: node.type, title: node.label, summary: node.content, confidence: confidence(node), relevance };
  }).sort((a, b) => (b.relevance * 0.7 + b.confidence * 0.3) - (a.relevance * 0.7 + a.confidence * 0.3) || a.id.localeCompare(b.id));
}
