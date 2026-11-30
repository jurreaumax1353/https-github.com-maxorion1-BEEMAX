import type { AIProvider } from "../providers/provider.js";
import type { ConversationAutoConsolidator } from "../memory-consolidation/auto-consolidator.js";
import { ConversationRepository } from "./repository.js";
import type { Conversation, ConversationMessage } from "./types.js";
import type { Message } from "./compat.js";

export class ConversationService {
  constructor(
    private readonly repository: ConversationRepository,
    private readonly provider?: AIProvider,
    private readonly autoConsolidator?: ConversationAutoConsolidator,
  ) {}

  create(ownerId: string, title?: string): Promise<Conversation> {
    if (!ownerId.trim()) throw new Error("Owner identity is required");
    return this.repository.create({ ownerId, title });
  }

  list(ownerId: string, limit?: number): Promise<Conversation[]> {
    return this.repository.list(ownerId, limit);
  }

  history(conversationId: string, ownerId: string, limit?: number): Promise<ConversationMessage[]> {
    return this.repository.messages(conversationId, ownerId, limit);
  }

  async send(conversationId: string, ownerId: string, content: string, model: string): Promise<ConversationMessage> {
    if (!this.provider) throw new Error("No reasoning provider is configured");
    await this.repository.append({ conversationId, ownerId, role: "user", content });
    const history = await this.repository.messages(conversationId, ownerId, 50);
    const response = await this.provider.generate({
      model,
      messages: history.map(({ role, content: text }) => ({ role, content: text })),
    });
    const assistantMessage = await this.repository.append({ conversationId, ownerId, role: "assistant", content: response.text,
      metadata: { provider: response.provider, model: response.model } });

    if (this.autoConsolidator) {
      // Consolidate only this exchange to avoid recreating memories from the full history on every turn.
      const exchange: Message[] = history.slice(-1).filter((message) => message.role !== "system").map((message) => ({
        id: message.id, conversationId: message.conversationId, role: message.role as "user" | "assistant",
        content: message.content, timestamp: message.createdAt,
      }));
      exchange.push({ id: assistantMessage.id, conversationId, role: "assistant", content: assistantMessage.content, timestamp: assistantMessage.createdAt });
      try {
        await this.autoConsolidator.consolidate(ownerId, exchange);
      } catch {
        // The assistant response is already durable; consolidation is best-effort and must not
        // turn a successful response into a client-visible failure that could trigger duplicates.
      }
    }
    return assistantMessage;
  }
}
