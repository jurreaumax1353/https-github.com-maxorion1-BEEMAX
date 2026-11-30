import type { ProviderPolicyResolver } from "./policy.js";
import type { ProviderRegistry, ProviderRequest, RoutedGenerateResult, ProviderTask } from "./registry.js";
import type { AIProvider } from "./provider.js";

/** Policy-driven adapter selection with explicit ordered fallbacks. */
export class ProviderRouter {
  constructor(private readonly registry: ProviderRegistry, private readonly policies: ProviderPolicyResolver) {}

  getProvider(task: ProviderTask): string {
    return this.policies.resolve(task).preferredProvider;
  }

  resolve(task: ProviderTask): AIProvider {
    const preferred = this.getProvider(task);
    const provider = this.registry.get(preferred);
    if (!provider) throw new Error(`Provider not registered: ${preferred}`);
    return provider;
  }

  async generate(input: ProviderRequest): Promise<RoutedGenerateResult> {
    const policy = this.policies.resolve(input.task);
    const candidates = [...new Set([policy.preferredProvider, ...(policy.fallbackProviders ?? [])])];
    const attemptedProviders: string[] = [];
    let lastError: unknown;
    for (const id of candidates) {
      const provider = this.registry.get(id);
      if (!provider) continue;
      attemptedProviders.push(provider.name);
      try {
        const result = await provider.generate({ model: input.model, messages: input.messages,
          maxTokens: input.maxTokens, temperature: input.temperature });
        return { ...result, attemptedProviders };
      } catch (error) {
        lastError = error;
      }
    }
    if (lastError instanceof Error) throw new Error(`All eligible providers failed: ${lastError.message}`);
    throw new Error(`No registered provider is available for task '${input.task}'`);
  }
}
