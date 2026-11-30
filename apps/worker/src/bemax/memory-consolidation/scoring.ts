import type { MemoryNode } from "./types.js";

/** Lightweight confidence heuristic, not a calibrated probability of truth. */
export class MemoryScorer {
  score(memory: MemoryNode): MemoryNode {
    let confidence = 0.5;
    if (memory.summary.length > 250) confidence += 0.1;
    if (memory.summary.length > 500) confidence += 0.1;
    if (/\b(maybe|perhaps|possibly|not sure|hypothetical)\b/i.test(memory.summary)) confidence -= 0.2;
    return { ...memory, confidence: Math.max(0, Math.min(1, Number(confidence.toFixed(2)))) };
  }
}
