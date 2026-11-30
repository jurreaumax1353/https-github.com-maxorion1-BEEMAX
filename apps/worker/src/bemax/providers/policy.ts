import type { ProviderPolicy, ProviderTask } from "./registry.js";

const DEFAULT_PROVIDER_BY_TASK: Record<ProviderTask, string> = {
  chat: "openai",
  planning: "anthropic",
  summary: "openai",
  retrieval: "local",
};

export class ProviderPolicyResolver {
  constructor(private readonly overrides: Partial<Record<ProviderTask, ProviderPolicy>> = {}) {}

  resolve(task: ProviderTask): ProviderPolicy {
    const override = this.overrides[task];
    return override ? { ...override, task } : { task, preferredProvider: DEFAULT_PROVIDER_BY_TASK[task] };
  }
}
