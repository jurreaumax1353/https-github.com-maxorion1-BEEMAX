export type ConversationRole = "system" | "user" | "assistant";

export interface Conversation {
  id: string;
  ownerId: string;
  title: string;
  createdAt: string;
  updatedAt: string;
}

export interface ConversationMessage {
  id: string;
  conversationId: string;
  role: ConversationRole;
  content: string;
  createdAt: string;
  metadata?: Record<string, unknown>;
}

export interface CreateConversationInput {
  ownerId: string;
  title?: string;
}

export interface AppendMessageInput {
  conversationId: string;
  ownerId: string;
  role: ConversationRole;
  content: string;
  metadata?: Record<string, unknown>;
}
