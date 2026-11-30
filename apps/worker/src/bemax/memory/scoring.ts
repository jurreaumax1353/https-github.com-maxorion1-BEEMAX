import type { MemoryCandidate } from "./extractor.js";
import type { Message } from "../conversation/compat.js";

/** Transparent heuristic confidence score; this is a prioritization signal, not truth probability. */
export function scoreMemory(candidate: MemoryCandidate, messages: Message[]): number {
  const sourceMessages = messages.filter((message) => candidate.messageIds.includes(message.id));
  if (!sourceMessages.length || !candidate.content.trim()) return 0;

  let score = 0.35;
  if (candidate.type === "evidence" && /\b(confirmed|measured|observed|data|metric|result)\b/i.test(candidate.content)) score += 0.2;
  if (candidate.type === "risk" && /\b(high|critical|severe|likely|immediate)\b/i.test(candidate.content)) score += 0.15;
  if (candidate.type === "opportunity" && /\b(revenue|adoption|growth|customer|market)\b/i.test(candidate.content)) score += 0.15;
  if (sourceMessages.some((message) => message.role === "user")) score += 0.1;
  if (candidate.content.length >= 40 && candidate.content.length <= 1_000) score += 0.1;
  if (/\b(maybe|perhaps|possibly|i think|not sure|hypothetical)\b/i.test(candidate.content)) score -= 0.2;
  return Math.max(0, Math.min(1, Number(score.toFixed(2))));
}
