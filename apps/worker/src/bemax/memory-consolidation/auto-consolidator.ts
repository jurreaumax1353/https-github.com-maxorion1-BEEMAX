import type { Message } from "../conversation/compat.js";
import type { MemoryRepository } from "./types.js";
import { MemoryConsolidator } from "./consolidator.js";

/** Runs consolidation and persists memories/links after an assistant response. */
export class ConversationAutoConsolidator {
  constructor(private readonly repository: MemoryRepository) {}

  async consolidate(ownerId: string, messages: Message[]): Promise<void> {
    const result = new MemoryConsolidator(ownerId).consolidate(messages);
    for (const memory of result.memories) await this.repository.saveMemory(memory);
    for (const link of result.links) {
      await this.repository.saveLink(ownerId, link.sourceId, link.targetId, link.relationship);
    }
  }
}
