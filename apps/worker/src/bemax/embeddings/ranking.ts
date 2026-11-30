import type { RankedMemory } from "./service.js";

/** Deterministic relevance/confidence tie-breaker for semantic similarity results. */
export class MemoryRanking {
  rank(items: RankedMemory[]): RankedMemory[] {
    return [...items].sort((a, b) => {
      const aConfidence = typeof a.memory.metadata?.confidence === "number" ? a.memory.metadata.confidence : 0.5;
      const bConfidence = typeof b.memory.metadata?.confidence === "number" ? b.memory.metadata.confidence : 0.5;
      return (b.score * 0.85 + bConfidence * 0.15) - (a.score * 0.85 + aConfidence * 0.15) || a.memory.id.localeCompare(b.memory.id);
    });
  }
}
