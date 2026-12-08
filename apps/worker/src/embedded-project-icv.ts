import { FREE_TIER_BUDGET, neuronReservation } from "./bemax/providers/workers-ai-budget.js";
import { handleProjectICV } from "./project-icv-gateway.js";
import { providerConfig } from "./providers.js";
import type { Env } from "./types.js";

/** Verify static prerequisites before a project can claim a step. */
function configured(env: Env): boolean {
  const id = env.PROJECT_ICV_PROVIDER_ID ?? "workers-ai";
  const model = env.PROJECT_ICV_MODEL ?? env.BEEMAX_REASONING_MODEL ?? FREE_TIER_BUDGET.defaultModel;
  const routedEnv = id === "workers-ai" && !env.BEEMAX_REASONING_PROVIDER ? { ...env, BEEMAX_REASONING_PROVIDER: "workers-ai" } : env;
  try {
    const provider = providerConfig(routedEnv).find((item) => item.id === id);
    if (!provider || !provider.enabled || !provider.credentialConfigured || !provider.capabilities.includes("reasoning") || !provider.models.includes(model)) return false;
    if (id === "workers-ai") {
      const limit = Number(env.BEEMAX_DAILY_FREE_NEURON_LIMIT ?? FREE_TIER_BUDGET.dailyFreeNeuronLimit);
      if (!Number.isSafeInteger(limit) || limit < 1 || limit > FREE_TIER_BUDGET.dailyFreeNeuronLimit ||
          !env.BEEMAX_MAX_BILLED_USD || Number(env.BEEMAX_MAX_BILLED_USD) !== 0 ||
          model !== (env.BEEMAX_REASONING_MODEL ?? FREE_TIER_BUDGET.defaultModel)) return false;
      neuronReservation(model, 1, 512);
      return true;
    }
    const budget = Number(env.BEEMAX_MAX_BILLED_USD);
    return env.PROJECT_ICV_ALLOW_BILLABLE_PROVIDER === "true" && Number.isFinite(budget) && budget > 0 &&
      provider.budgetUsd <= budget && Boolean(provider.type === "beemax" ? env.BEEMAX_MODEL : env.INTELLIGENCE_GATEWAY);
  } catch { return false; }
}

/** Preserve an explicit private service binding; the in-process alternative is opt-in. */
export function withEmbeddedProjectICV(env: Env, ctx: ExecutionContext): Env {
  if (env.PROJECT_ICV_EXECUTOR || env.PROJECT_ICV_EMBEDDED_ENABLED !== "true" ||
      env.PROJECT_ICV_EXECUTOR_ENABLED !== "true" || !configured(env)) return env;
  const binding = { fetch: (input: RequestInfo | URL, init?: RequestInit) => handleProjectICV(new Request(input, init), env, ctx) } as Fetcher;
  return { ...env, PROJECT_ICV_EXECUTOR: binding };
}
