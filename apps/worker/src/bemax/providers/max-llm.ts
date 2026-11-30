import type { ProviderTask } from "./registry.js";
export { ProviderRouter } from "./router.js";
export { ProviderPolicyResolver } from "./policy.js";
export { ProviderRegistry } from "./registry.js";
export type { ProviderTask, ProviderPolicy, ProviderRequest, RoutedGenerateResult } from "./registry.js";

/** Provider-agnostic cognitive interface for BEMAX/MAX-LLM callers. */
export interface CognitiveProvider {
  readonly id: string;
  reason(prompt: string): Promise<string>;
  embed(text: string): Promise<number[]>;
}

/** MAX-LLM facade delegates inference routing; it does not own model intelligence or credentials. */
export class MaxLLM {
  constructor(
    private readonly router: import("./router.js").ProviderRouter,
    private readonly models: Partial<Record<ProviderTask, string>> = {},
    private readonly embeddingProvider?: Pick<import("./provider.js").LLMProvider, "embed">,
  ) {}

  chat(message: string): Promise<string> { return this.complete("chat", message); }
  reason(message: string): Promise<string> { return this.complete("reasoning", message); }
  plan(message: string): Promise<string> { return this.complete("planning", message); }
  summarize(message: string): Promise<string> { return this.complete("summary", message); }

  async embed(text: string): Promise<number[]> {
    if (!this.embeddingProvider) throw new Error("No embedding provider is configured");
    return this.embeddingProvider.embed(text);
  }

  private async complete(task: ProviderTask, prompt: string): Promise<string> {
    const normalized = prompt.trim();
    if (!normalized || normalized.length > 100_000) throw new Error("Prompt must be between 1 and 100000 characters");
    const providerId = this.router.getProvider(task);
    const model = this.models[task] ?? "default";
    const result = await this.router.generate({ task, model, messages: [{ role: "user", content: normalized }] });
    if (!result.text) throw new Error(`Provider '${providerId}' returned an empty response`);
    return result.text;
  }
}

export type MaxLLMTask = ProviderTask;
