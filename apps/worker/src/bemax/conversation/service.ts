import type { AIProvider } from "../providers/provider.js";
import { ConversationRepository } from "./repository.js";
import type { Conversation, ConversationMessage } from "./types.js";

export class ConversationService {
  constructor(private readonly repository: ConversationRepository, private readonly provider?: AIProvider) {}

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
    return this.repository.append({ conversationId, ownerId, role: "assistant", content: response.text,
      metadata: { provider: response.provider, model: response.model } });
  }
}
