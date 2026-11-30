import type { Message } from "../conversation/compat.js";
import type { MemoryNodeType } from "../memory-graph/types.js";

export interface MemoryCandidate {
  type: Extract<MemoryNodeType, "risk" | "evidence" | "brief" | "opportunity">;
  label: string;
  content: string;
  messageIds: string[];
}

const TYPE_CUES: Array<{ type: MemoryCandidate["type"]; pattern: RegExp }> = [
  { type: "risk", pattern: /\b(risk|threat|blocker|uncertain|may fail|could fail|concern|issue)\b/i },
  { type: "opportunity", pattern: /\b(opportunity|potential|growth|could improve|upside|prospect)\b/i },
  { type: "evidence", pattern: /\b(evidence|data|metric|measured|observed|confirmed|shows|result)\b/i },
];

/** Extracts concise, traceable statements without inventing facts or calling an LLM. */
export class MemoryExtractor {
  extract(messages: Message[]): MemoryCandidate[] {
    const candidates: MemoryCandidate[] = [];
    for (const message of messages) {
      if (message.role !== "user" && message.role !== "assistant") continue;
      const content = message.content.trim();
      if (!content || content.length > 20_000) continue;
      const statements = content.split(/(?<=[.!?])\s+|\n+/).map((part) => part.trim()).filter(Boolean);
      for (const statement of statements) {
        if (statement.length < 20) continue;
        const match = TYPE_CUES.find(({ pattern }) => pattern.test(statement));
        const type = match?.type ?? (message.role === "assistant" ? "brief" : undefined);
        if (!type) continue;
        candidates.push({
          type,
          label: statement.slice(0, 160),
          content: statement.slice(0, 8_000),
          messageIds: [message.id],
        });
      }
    }
    return candidates;
  }
}
