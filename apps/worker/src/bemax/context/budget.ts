import type { RankedEvidence } from "./ranker.js";
import type { MemoryNode } from "../memory-graph/types.js";

export interface TokenContextBudget {
  /** Approximate model-token allowance; four characters per token. */
  maxTokens: number;
  maxEvidenceItems?: number;
}

export class ContextBudget {
  trim<T>(items: T[], maxItems = 20): T[] {
    const bounded = Number.isFinite(maxItems) ? Math.max(0, Math.min(Math.floor(maxItems), 200)) : 20;
    return items.slice(0, bounded);
  }

  fit(items: RankedEvidence[], budget: TokenContextBudget): RankedEvidence[] {
    const maxTokens = Math.max(1, Math.min(Math.floor(budget.maxTokens), 100_000));
    const maxItems = Math.max(1, Math.min(Math.floor(budget.maxEvidenceItems ?? 50), 200));
    const selected: RankedEvidence[] = [];
    let usedTokens = 0;
    for (const item of items.slice(0, maxItems)) {
      const header = `[${item.type} | ${item.id} | confidence ${item.confidence.toFixed(2)}] ${item.title}\n`;
      const remainingChars = Math.max(0, (maxTokens - usedTokens) * 4 - header.length);
      if (remainingChars < 24) break;
      const summary = item.summary.slice(0, remainingChars);
      const cost = Math.ceil((header.length + summary.length + 2) / 4);
      if (usedTokens + cost > maxTokens) break;
      selected.push({ ...item, summary });
      usedTokens += cost;
    }
    return selected;
  }
}

export function fitContextBudget(items: RankedEvidence[], budget: TokenContextBudget): RankedEvidence[] {
  return new ContextBudget().fit(items, budget);
}

export function trimMemories(memories: MemoryNode[], maxItems = 20): MemoryNode[] {
  return new ContextBudget().trim(memories, maxItems);
}
