import { responseJson, validateInput } from "./provider.js";
import type { AIProvider, FetchLike, GenerateInput, GenerateResult } from "./provider.js";

export class AnthropicProvider implements AIProvider {
  readonly name = "anthropic";
  constructor(private readonly apiKey: string, private readonly fetcher: FetchLike = fetch, private readonly endpoint = "https://api.anthropic.com/v1/messages") {}

  async generate(input: GenerateInput): Promise<GenerateResult> {
    validateInput(input);
    const system = input.messages.filter((message) => message.role === "system").map((message) => message.content).join("\n\n");
    const messages = input.messages.filter((message) => message.role !== "system");
    const response = await this.fetcher(this.endpoint, { method: "POST", headers: { "x-api-key": this.apiKey, "anthropic-version": "2023-06-01", "Content-Type": "application/json" },
      body: JSON.stringify({ model: input.model, max_tokens: input.maxTokens ?? 1024, system, messages, temperature: input.temperature }), signal: AbortSignal.timeout(30_000) });
    const body = await responseJson(response);
    const text = Array.isArray(body.content) ? body.content.filter((part: { type?: string }) => part.type === "text").map((part: { text?: string }) => part.text ?? "").join("") : "";
    if (!text) throw new Error("Anthropic response did not contain text");
    return { provider: this.name, model: typeof body.model === "string" ? body.model : input.model, text,
      usage: { inputTokens: body.usage?.input_tokens, outputTokens: body.usage?.output_tokens } };
  }
}
