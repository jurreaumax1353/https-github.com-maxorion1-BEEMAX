import { OpenAIProvider } from "./openai.js";
import { boundedJson } from "../web/search.js";
import type { AIProvider, FetchLike, GenerateInput, GenerateResult } from "./provider.js";

/** Workers AI's OpenAI-compatible endpoint; credentials remain in the adapter. */
export class WorkersAIProvider implements AIProvider {
  readonly name = "workers-ai";
  private readonly provider: OpenAIProvider;

  constructor(accountId: string, apiToken: string, fetcher: FetchLike = fetch) {
    if (!/^[a-f0-9]{32}$/i.test(accountId) || !apiToken.trim()) {
      throw new Error("Workers AI credentials are not configured");
    }
    const baseUrl = `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/v1`;
    const safeFetch: FetchLike = async (resource, init) => {
      const response = await fetcher(resource, { ...init, redirect: "error" });
      const body = await boundedJson(response, 65_536);
      return Response.json(body, { status: response.status });
    };
    this.provider = new OpenAIProvider(apiToken, safeFetch, `${baseUrl}/chat/completions`, `${baseUrl}/embeddings`);
  }

  async generate(input: GenerateInput): Promise<GenerateResult> {
    const result = await this.provider.generate(input);
    return { ...result, provider: this.name };
  }
}
