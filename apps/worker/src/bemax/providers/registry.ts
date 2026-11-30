import type { AIProvider, GenerateInput, GenerateResult } from "./provider.js";

export type ProviderTask = "chat" | "reasoning" | "planning" | "retrieval" | "simulation" | "summary";

export interface ProviderPolicy {
  task: ProviderTask;
  preferredProvider: string;
  fallbackProviders?: string[];
}

export interface ProviderRequest extends GenerateInput { task: ProviderTask }
export interface RoutedGenerateResult extends GenerateResult { attemptedProviders: string[] }
export interface ProviderHealth { providerId: string; healthy: boolean; checkedAt: string; consecutiveFailures: number }

export class ProviderRegistry {
  private readonly providers = new Map<string, AIProvider>();
  private readonly health = new Map<string, ProviderHealth>();

  register(id: string, provider: AIProvider): void;
  register(provider: AIProvider): void;
  register(idOrProvider: string | AIProvider, maybeProvider?: AIProvider): void {
    const provider = typeof idOrProvider === "string" ? maybeProvider : idOrProvider;
    const id = (typeof idOrProvider === "string" ? idOrProvider : idOrProvider.name).trim().toLowerCase();
    if (!provider || !/^[a-z][a-z0-9._-]{0,63}$/.test(id)) throw new Error("Invalid provider registration");
    if (this.providers.has(id)) throw new Error(`Provider already registered: ${id}`);
    this.providers.set(id, provider);
    this.health.set(id, { providerId: id, healthy: true, checkedAt: new Date().toISOString(), consecutiveFailures: 0 });
  }

  get(id: string): AIProvider | undefined { return this.providers.get(id.toLowerCase()); }
  list(): string[] { return [...this.providers.keys()]; }
  providerHealth(id: string): ProviderHealth | undefined { return this.health.get(id.toLowerCase()); }
  healthSnapshot(): ProviderHealth[] { return [...this.health.values()].map((item) => ({ ...item })); }
  recordHealth(id: string, healthy: boolean): void {
    const key = id.toLowerCase();
    if (!this.providers.has(key)) throw new Error(`Provider not registered: ${id}`);
    const prior = this.health.get(key)!;
    this.health.set(key, { providerId: key, healthy, checkedAt: new Date().toISOString(), consecutiveFailures: healthy ? 0 : prior.consecutiveFailures + 1 });
  }
}
