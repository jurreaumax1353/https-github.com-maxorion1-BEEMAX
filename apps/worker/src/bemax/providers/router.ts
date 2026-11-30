import type { ProviderPolicyResolver } from "./policy.js";
import type { ProviderRegistry, ProviderRequest, RoutedGenerateResult, ProviderTask } from "./registry.js";
import type { AIProvider } from "./provider.js";

/** Policy-driven provider routing with health-aware ordered fallback. */
export class ProviderRouter {
  constructor(private readonly registry: ProviderRegistry, private readonly policies: ProviderPolicyResolver) {}

  getProvider(task: ProviderTask): string { return this.policies.resolve(task).preferredProvider; }

  resolve(task: ProviderTask): AIProvider {
    const id = this.getProvider(task);
    const provider = this.registry.get(id);
    if (!provider) throw new Error(`Provider not registered: ${id}`);
    return provider;
  }

  async generate(input: ProviderRequest): Promise<RoutedGenerateResult> {
    const policy = this.policies.resolve(input.task);
    const ids = [...new Set([policy.preferredProvider, ...(policy.fallbackProviders ?? [])])];
    const candidates = ids.filter((id) => this.registry.get(id) && this.registry.providerHealth(id)?.healthy !== false);
    const attemptedProviders: string[] = [];
    let lastError: unknown;
    for (const id of candidates) {
      const provider = this.registry.get(id)!;
      attemptedProviders.push(provider.name);
      try {
        const result = await provider.generate({ model: input.model, messages: input.messages, maxTokens: input.maxTokens, temperature: input.temperature });
        this.registry.recordHealth(id, true);
        return { ...result, attemptedProviders };
      } catch (error) {
        this.registry.recordHealth(id, false);
        lastError = error;
      }
    }
    if (lastError instanceof Error) throw new Error(`All eligible providers failed: ${lastError.message}`);
    throw new Error(`No healthy registered provider is available for task '${input.task}'`);
  }
}
