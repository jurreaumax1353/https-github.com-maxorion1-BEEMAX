import type { AIProvider, GenerateInput, GenerateResult } from "./provider.js";

export type ProviderTask = "chat" | "reasoning" | "planning" | "summary" | "retrieval" | "simulation";

export interface ProviderPolicy {
  task: ProviderTask;
  preferredProvider: string;
  fallbackProviders?: string[];
}

export interface ProviderRequest extends Omit<GenerateInput, "model"> {
  task: ProviderTask;
  model: string;
}

export interface RoutedGenerateResult extends GenerateResult {
  attemptedProviders: string[];
}

export class ProviderRegistry {
  private readonly providers = new Map<string, AIProvider>();

  register(provider: AIProvider): void {
    const id = provider.name.trim().toLowerCase();
    if (!/^[a-z][a-z0-9._-]{0,63}$/.test(id)) throw new Error("Invalid provider identifier");
    if (this.providers.has(id)) throw new Error(`Provider already registered: ${id}`);
    this.providers.set(id, provider);
  }

  get(id: string): AIProvider | undefined { return this.providers.get(id.toLowerCase()); }
  list(): string[] { return [...this.providers.keys()]; }
}
