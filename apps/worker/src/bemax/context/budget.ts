import type { RankedEvidence } from "./ranker.js";

export interface ContextBudget {
  /** Approximate model-token allowance; four characters per token is used conservatively. */
  maxTokens: number;
  maxEvidenceItems?: number;
}

export function fitContextBudget(items: RankedEvidence[], budget: ContextBudget): RankedEvidence[] {
  const maxTokens = Math.max(1, Math.min(Math.floor(budget.maxTokens), 100_000));
  const maxItems = Math.max(1, Math.min(Math.floor(budget.maxEvidenceItems ?? 50), 200));
  const selected: RankedEvidence[] = [];
  let usedTokens = 0;
  for (const item of items.slice(0, maxItems)) {
    const header = `[${item.type} | ${item.id} | confidence ${item.confidence.toFixed(2)}] ${item.title}\n`;
    const remainingChars = Math.max(0, (maxTokens - usedTokens) * 4 - header.length);
    if (remainingChars < 24) break;
    const summary = item.summary.slice(0, remainingChars);
    const boundedItem = { ...item, summary };
    const cost = Math.ceil((header.length + summary.length + 2) / 4);
    if (usedTokens + cost > maxTokens) break;
    selected.push(boundedItem);
    usedTokens += cost;
  }
  return selected;
}
