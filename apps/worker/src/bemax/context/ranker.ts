import type { MemoryNode, MemoryNodeType } from "../memory-graph/types.js";

export interface RankedEvidence {
  id: string;
  type: MemoryNodeType;
  title: string;
  summary: string;
  confidence: number;
  relevance: number;
}

function terms(value: string): Set<string> {
  return new Set(value.toLocaleLowerCase().match(/[\p{L}\p{N}]{2,}/gu) ?? []);
}

export function rankEvidence(query: string, nodes: MemoryNode[]): RankedEvidence[] {
  const queryTerms = terms(query);
  return nodes.map((node) => {
    const searchable = terms(`${node.label} ${node.content}`);
    const intersection = [...queryTerms].filter((term) => searchable.has(term)).length;
    const relevance = queryTerms.size ? intersection / queryTerms.size : 0;
    const rawConfidence = node.metadata?.confidence;
    const confidence = typeof rawConfidence === "number" && Number.isFinite(rawConfidence)
      ? Math.max(0, Math.min(1, rawConfidence)) : 0.5;
    return { id: node.id, type: node.type, title: node.label, summary: node.content,
      confidence, relevance, _score: relevance * 0.7 + confidence * 0.3 };
  }).sort((a, b) => b._score - a._score || a.id.localeCompare(b.id))
    .map(({ _score: _ignored, ...item }) => item);
}
