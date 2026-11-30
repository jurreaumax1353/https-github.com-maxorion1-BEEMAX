import { api } from "./client";

export interface BemaxConversation { id: string; title: string; createdAt: string; updatedAt: string; }
export interface BemaxConversationMessage { id: string; conversationId: string; role: "system" | "user" | "assistant"; content: string; createdAt: string; }
export interface BemaxChatResponse { response: string; memoriesUsed: string[]; confidence: number; memoriesCreated?: string[]; }

export function createBemaxConversation(title = "BEEMAX HUD Session") {
  return api<BemaxConversation>("/api/bemax/conversations", { method: "POST", body: JSON.stringify({ title }) });
}

export function getBemaxMessages(conversationId: string) {
  return api<BemaxConversationMessage[]>(`/api/bemax/conversations/${encodeURIComponent(conversationId)}/messages`);
}

export function chatBemax(conversationId: string, message: string) {
  return api<BemaxChatResponse>("/api/bemax/chat", { method: "POST", body: JSON.stringify({ conversationId, message }) });
}
