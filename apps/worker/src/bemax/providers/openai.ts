import { responseJson, validateInput } from "./provider.js";
import type { AIProvider, FetchLike, GenerateInput, GenerateResult, LLMProvider } from "./provider.js";

export class OpenAIProvider implements AIProvider, LLMProvider {
  readonly name = "openai";
  constructor(
    private readonly apiKey: string,
    private readonly fetcher: FetchLike = fetch,
    private readonly endpoint = "https://api.openai.com/v1/chat/completions",
    private readonly embeddingsEndpoint = "https://api.openai.com/v1/embeddings",
    private readonly defaultModel = "gpt-4o-mini",
  ) {}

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

  async chat(prompt: string): Promise<string> {
    const result = await this.generate({ model: this.defaultModel, messages: [{ role: "user", content: prompt }] });
    return result.text;
  }

  summarize(text: string): Promise<string> {
    return this.chat(`Summarize the following text faithfully. Preserve key facts and uncertainty; do not add information.\n\n${text.slice(0, 100_000)}`);
  }

  async embed(text: string): Promise<number[]> {
    if (!text.trim() || text.length > 100_000) throw new Error("Embedding input must be between 1 and 100000 characters");
    const response = await this.fetcher(this.embeddingsEndpoint, { method: "POST", headers: { Authorization: `Bearer ${this.apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ model: "text-embedding-3-small", input: text }), signal: AbortSignal.timeout(30_000) });
    const body = await responseJson(response);
    const vector = body.data?.[0]?.embedding;
    if (!Array.isArray(vector) || !vector.length || !vector.every((value: unknown) => typeof value === "number" && Number.isFinite(value))) {
      throw new Error("OpenAI response did not contain a valid embedding");
    }
    return vector as number[];
  }
}
