import type { MemoryNode } from "../memory-graph/types.js";

export interface EvidenceCitation {
  id: string;
  title: string;
  confidence: number;
}

export class EvidenceAttribution {
  cite(memories: MemoryNode[]): EvidenceCitation[] {
    return memories.filter((memory) => memory.type === "evidence").map((memory) => ({
      id: memory.id,
      title: memory.label,
      confidence: typeof memory.metadata?.confidence === "number" ? memory.metadata.confidence : 0.5,
    }));
  }
}
