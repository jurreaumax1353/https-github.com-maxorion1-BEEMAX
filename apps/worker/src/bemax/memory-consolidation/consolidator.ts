import type { Message } from "../conversation/compat.js";
import { MemoryExtractor } from "./extractor.js";
import { MemoryLinker } from "./linker.js";
import { MemoryScorer } from "./scoring.js";
import type { ConsolidationResult } from "./types.js";

export class MemoryConsolidator {
  constructor(
    private readonly ownerId: string,
    private readonly extractor = new MemoryExtractor(),
    private readonly scorer = new MemoryScorer(),
    private readonly linker = new MemoryLinker(),
  ) {
    if (!ownerId.trim()) throw new Error("Owner identity is required");
  }

  consolidate(messages: Message[]): ConsolidationResult {
    if (messages.length > 500) throw new Error("Consolidation accepts at most 500 messages");
    const seen = new Set<string>();
    const memories = this.extractor.extract(messages, this.ownerId).map((memory) => this.scorer.score(memory))
      .filter((memory) => {
        const key = `${memory.type}:${memory.summary.toLocaleLowerCase()}`;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
    return { memories, links: this.linker.link(memories) };
  }
}
