import type { Conversation, ConversationMessage } from "./types.js";
import { ConversationRepository } from "./repository.js";

export interface Message {
  id: string;
  conversationId: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}

export interface ConversationContext {
  conversation: Conversation;
  messages: Message[];
}

/** Owner-scoped repository contract. Ownership is explicit for reads and writes. */
export interface ConversationRepositoryPort {
  create(title: string, ownerId: string): Promise<string>;
  get(id: string, ownerId: string): Promise<Conversation | null>;
  addMessage(message: Message, ownerId: string): Promise<void>;
  history(conversationId: string, ownerId: string): Promise<Message[]>;
}

/** Adapts the D1 repository to the compact conversation contract without dropping access checks. */
export class D1ConversationRepositoryPort implements ConversationRepositoryPort {
  constructor(private readonly repository: ConversationRepository) {}

  async create(title: string, ownerId: string): Promise<string> {
    return (await this.repository.create({ title, ownerId })).id;
  }

  get(id: string, ownerId: string): Promise<Conversation | null> {
    return this.repository.get(id, ownerId);
  }

  async addMessage(message: Message, ownerId: string): Promise<void> {
    await this.repository.append({ conversationId: message.conversationId, ownerId, role: message.role,
      content: message.content, metadata: { suppliedId: message.id, timestamp: message.timestamp } });
  }

  async history(conversationId: string, ownerId: string): Promise<Message[]> {
    return (await this.repository.messages(conversationId, ownerId)).filter((message): message is ConversationMessage & { role: "user" | "assistant" } => message.role !== "system")
      .map((message) => ({ id: message.id, conversationId: message.conversationId, role: message.role,
        content: message.content, timestamp: message.createdAt }));
  }
}

export class ConversationCompatibilityService {
  constructor(private readonly repo: ConversationRepositoryPort) {}

  createConversation(title: string, ownerId: string): Promise<string> {
    return this.repo.create(title, ownerId);
  }

  appendMessage(message: Message, ownerId: string): Promise<void> {
    return this.repo.addMessage(message, ownerId);
  }

  getHistory(conversationId: string, ownerId: string): Promise<Message[]> {
    return this.repo.history(conversationId, ownerId);
  }
}
