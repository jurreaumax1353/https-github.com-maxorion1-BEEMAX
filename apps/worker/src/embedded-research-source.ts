import { hasResearchCatalog, searchCuratedResearch } from "./research-source-gateway.js";
import type { Env } from "./types.js";
import { researchReaderDailyLimit } from "./research-reader-quota.js";

/** Keep the explicit service binding authoritative; the local reader is opt-in. */
export function withEmbeddedResearchSource(env: Env): Env {
  if (env.RESEARCH_SOURCE || env.RESEARCH_SOURCE_EMBEDDED_ENABLED !== "true" ||
      !env.WEB_DOMAIN_READER || !env.BROWSER || !env.RESEARCH_READER_QUOTA ||
      !researchReaderDailyLimit(env.RESEARCH_READER_DAILY_LIMIT) || !hasResearchCatalog(env)) return env;

  const source = {
    fetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
      return searchCuratedResearch(new Request(input, init), env, env.RESEARCH_READER_QUOTA!);
    },
  } as Fetcher;
  return { ...env, RESEARCH_SOURCE: source };
}
