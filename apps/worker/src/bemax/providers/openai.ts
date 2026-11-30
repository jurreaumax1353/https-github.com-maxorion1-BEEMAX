import { responseJson, validateInput } from "./provider.js";
import type { AIProvider, FetchLike, GenerateInput, GenerateResult } from "./provider.js";

export class OpenAIProvider implements AIProvider {
  readonly name = "openai";
  constructor(private readonly apiKey: string, private readonly fetcher: FetchLike = fetch, private readonly endpoint = "https://api.openai.com/v1/chat/completions") {}

  async generate(input: GenerateInput): Promise<GenerateResult> {
    validateInput(input);
    const response = await this.fetcher(this.endpoint, { method: "POST", headers: { Authorization: `Bearer ${this.apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ model: input.model, messages: input.messages, max_tokens: input.maxTokens, temperature: input.temperature }), signal: AbortSignal.timeout(30_000) });
    const body = await responseJson(response);
    const text = body.choices?.[0]?.message?.content;
    if (typeof text !== "string") throw new Error("OpenAI response did not contain text");
    return { provider: this.name, model: typeof body.model === "string" ? body.model : input.model, text,
      usage: { inputTokens: body.usage?.prompt_tokens, outputTokens: body.usage?.completion_tokens } };
  }
}
