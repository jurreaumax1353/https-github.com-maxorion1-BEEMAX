export type ProviderMessage = { role: "system" | "user" | "assistant"; content: string };
export interface GenerateInput { model: string; messages: ProviderMessage[]; maxTokens?: number; temperature?: number }
export interface GenerateResult { provider: string; model: string; text: string; usage?: { inputTokens?: number; outputTokens?: number } }
export interface AIProvider { readonly name: string; generate(input: GenerateInput): Promise<GenerateResult> }

/** Common language-model capabilities; providers may report unsupported embeddings explicitly. */
export interface LLMProvider {
  chat(prompt: string): Promise<string>;
  summarize(text: string): Promise<string>;
  embed(text: string): Promise<number[]>;
}

export type FetchLike = typeof fetch;

export class ProviderRequestError extends Error {
  constructor(message: string, readonly status?: number) { super(message); this.name = "ProviderRequestError"; }
}

export async function responseJson(response: Response): Promise<Record<string, any>> {
  let body: unknown;
  try { body = await response.json(); } catch { throw new ProviderRequestError("Provider returned invalid JSON", response.status); }
  if (!response.ok) throw new ProviderRequestError(`Provider request failed (${response.status})`, response.status);
  if (!body || typeof body !== "object" || Array.isArray(body)) throw new ProviderRequestError("Provider response has an invalid shape", response.status);
  return body as Record<string, any>;
}

export function validateInput(input: GenerateInput): void {
  if (!input.model.trim() || !input.messages.length || input.messages.length > 100) throw new Error("A model and 1-100 messages are required");
  if (input.messages.some((message) => typeof message.content !== "string" || message.content.length > 100_000)) throw new Error("Provider message is invalid or too large");
}
