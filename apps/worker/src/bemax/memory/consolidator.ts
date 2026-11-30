import type { Message } from "../conversation/compat.js";
import type { MemoryNode } from "../memory-graph/types.js";
import { MemoryExtractor } from "./extractor.js";
import { scoreMemory } from "./scoring.js";

export interface MemoryConsolidator {
  consolidate(messages: Message[]): Promise<MemoryNode[]>;
}

/** Converts conversation messages into scored, deduplicated memory candidates.
 * Supply an owner ID when creating the consolidator so extracted memories remain tenant-scoped.
 */
export class ConversationMemoryConsolidator implements MemoryConsolidator {
  constructor(private readonly ownerId: string, private readonly extractor = new MemoryExtractor()) {
    if (!ownerId.trim()) throw new Error("Owner identity is required");
  }

  async consolidate(messages: Message[]): Promise<MemoryNode[]> {
    if (!Array.isArray(messages) || messages.length > 500) throw new Error("Consolidation accepts at most 500 messages");
    const candidates = this.extractor.extract(messages);
    const seen = new Set<string>();
    return candidates
      .map((candidate) => ({ candidate, confidence: scoreMemory(candidate, messages) }))
      .filter(({ candidate, confidence }) => {
        const key = `${candidate.type}:${candidate.label.toLocaleLowerCase()}`;
        if (confidence < 0.25 || seen.has(key)) return false;
        seen.add(key);
        return true;
      })
      .map(({ candidate, confidence }) => ({
        id: crypto.randomUUID(),
        ownerId: this.ownerId,
        type: candidate.type,
        label: candidate.label,
        content: candidate.content,
        createdAt: new Date().toISOString(),
        metadata: { confidence, source: "conversation-consolidation", sourceMessageIds: candidate.messageIds },
      }));
  }
}
