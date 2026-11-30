import type { MemoryRetriever, MemorySearchOptions } from "../memory-graph/retrieval.js";
import type { MemoryNode } from "../memory-graph/types.js";
import { rankEvidence, type RankedEvidence } from "./ranker.js";
import { fitContextBudget, type ContextBudget } from "./budget.js";

export interface AssembledContext {
  query: string;
  evidence: RankedEvidence[];
  text: string;
  estimatedTokens: number;
}

export class ContextAssembler {
  constructor(
    private readonly retriever: MemoryRetriever,
    private readonly budget: ContextBudget = { maxTokens: 4_000 },
  ) {}

  async assemble(input: Omit<MemorySearchOptions, "query"> & { query: string }): Promise<AssembledContext> {
    const nodes: MemoryNode[] = await this.retriever.search({ ...input, limit: input.limit ?? 100 });
    const ranked = rankEvidence(input.query, nodes);
    const evidence = fitContextBudget(ranked, this.budget);
    const text = evidence.map((item) =>
      `[${item.type} | ${item.id} | confidence ${item.confidence.toFixed(2)}] ${item.title}\n${item.summary}`,
    ).join("\n\n");
    return { query: input.query, evidence, text, estimatedTokens: Math.ceil(text.length / 4) };
  }
}
