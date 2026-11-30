import { responseJson, validateInput } from "./provider.js";
import type { AIProvider, FetchLike, GenerateInput, GenerateResult } from "./provider.js";

/** Adapter for an OpenAI-compatible local inference endpoint. Configure its URL server-side only. */
export class LocalProvider implements AIProvider {
  readonly name = "local";
  constructor(private readonly endpoint: string, private readonly fetcher: FetchLike = fetch, private readonly apiKey?: string) {
    const url = new URL(endpoint);
    if (url.protocol !== "http:" && url.protocol !== "https:") throw new Error("Local provider endpoint must use HTTP(S)");
  }

  async generate(input: GenerateInput): Promise<GenerateResult> {
    validateInput(input);
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (this.apiKey) headers.Authorization = `Bearer ${this.apiKey}`;
    const response = await this.fetcher(this.endpoint, { method: "POST", headers,
      body: JSON.stringify({ model: input.model, messages: input.messages, max_tokens: input.maxTokens, temperature: input.temperature }), signal: AbortSignal.timeout(30_000) });
    const body = await responseJson(response);
    const text = body.choices?.[0]?.message?.content;
    if (typeof text !== "string") throw new Error("Local provider response did not contain text");
    return { provider: this.name, model: typeof body.model === "string" ? body.model : input.model, text,
      usage: { inputTokens: body.usage?.prompt_tokens, outputTokens: body.usage?.completion_tokens } };
  }
}
