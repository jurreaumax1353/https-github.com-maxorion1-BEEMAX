import { boundedJson, publicWebUrl } from "./bemax/web/search.js";
import Exa from "exa-js";

interface Env {
  EXA_SEARCH_ENABLED?: string;
  EXA_API_KEY?: string;
  EXA_MONTHLY_SEARCH_LIMIT?: string;
  EXA_SEARCH_QUOTA?: DurableObjectNamespace;
}

const maximumFreeSearches = 2000;
const noCache = { "Cache-Control": "no-store" };

/** One shared durable object reserves search attempts before any provider request. */
export class ExaSearchQuota {
  constructor(private readonly state: DurableObjectState, private readonly env: Env) {}

  async fetch(request: Request): Promise<Response> {
    if (request.method !== "POST" || new URL(request.url).pathname !== "/reserve") return new Response(null, { status: 404 });
    const raw = this.env.EXA_MONTHLY_SEARCH_LIMIT ?? String(maximumFreeSearches);
    const limit = /^\d+$/.test(raw) ? Number(raw) : NaN;
    if (!Number.isSafeInteger(limit) || limit < 1 || limit > maximumFreeSearches) return new Response(null, { status: 503 });
    return this.state.blockConcurrencyWhile(async () => {
      const month = new Date().toISOString().slice(0, 7);
      const previous = await this.state.storage.get<{ month: string; used: number }>("quota");
      if (previous && (typeof previous.month !== "string" || !Number.isSafeInteger(previous.used) || previous.used < 0)) return new Response(null, { status: 503 });
      const used = previous?.month === month ? previous.used : 0;
      if (used >= limit) return new Response(null, { status: 429 });
      await this.state.storage.put("quota", { month, used: used + 1 });
      return new Response(null, { status: 204 });
    });
  }
}

/** Private BEEMAX search service: Exa Lite supplies cached snippets, not live research evidence. */
export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (request.method !== "POST" || new URL(request.url).pathname !== "/search") return Response.json({ error: "Not found" }, { status: 404, headers: noCache });
    if (env.EXA_SEARCH_ENABLED !== "true" || !env.EXA_API_KEY?.trim() || !env.EXA_SEARCH_QUOTA)
      return Response.json({ error: "Web search is not configured" }, { status: 503, headers: noCache });
    let body: unknown;
    try { body = await boundedJson(new Response(request.body), 2048); }
    catch { return Response.json({ error: "Invalid request" }, { status: 400, headers: noCache }); }
    const query = body && typeof body === "object" && !Array.isArray(body) ? (body as { query?: unknown }).query : undefined;
    if (typeof query !== "string" || !query.trim() || query.length > 400) return Response.json({ error: "Invalid query" }, { status: 400, headers: noCache });
    try {
      const quota = env.EXA_SEARCH_QUOTA.get(env.EXA_SEARCH_QUOTA.idFromName("monthly-search"));
      const reservation = await quota.fetch("https://quota.internal/reserve", { method: "POST" });
      if (!reservation.ok) return Response.json(reservation.status === 429
        ? { error: "Web search limit reached", code: "WEB_SEARCH_QUOTA_EXHAUSTED" }
        : { error: "Web search quota unavailable" }, { status: reservation.status === 429 ? 429 : 503, headers: noCache });
      const client = new Exa(env.EXA_API_KEY, {
        baseURL: "https://api.exa.ai", timeout: 10_000, warnings: "silent",
        // Keep the Worker's existing response-size and redirect boundaries around the SDK.
        fetch: (async (input: RequestInfo | URL, init?: RequestInit) => {
          const response = await fetch(input, { ...init, redirect: "manual" });
          if (!response.ok) { await response.body?.cancel(); throw new Error("Search provider unavailable"); }
          return Response.json(await boundedJson(response, 262144));
        }) as never,
      });
      const data = await client.search(query.trim(), {
        type: "lite", numResults: 5, contents: { highlights: true },
        objective: "Rank sources that directly answer the user's question first, exclude unrelated pages, and return relevant passages.",
      });
      const candidates: unknown = data?.results;
      if (!Array.isArray(candidates)) throw new Error("Invalid search response");
      const results = candidates.slice(0, 5).flatMap((item: unknown) => {
        if (!item || typeof item !== "object" || Array.isArray(item)) return [];
        const row = item as Record<string, unknown>, url = publicWebUrl(row.url);
        const snippet = Array.isArray(row.highlights) ? row.highlights.filter((part): part is string => typeof part === "string").join("\n").slice(0, 1200) : "";
        if (!url || typeof row.title !== "string" || !row.title.trim() || !snippet.trim()) return [];
        return [{ url, title: row.title.slice(0, 200), snippet, pageStatus: "not_attempted" }];
      });
      return Response.json({ results }, { headers: noCache });
    } catch {
      return Response.json({ error: "Web search unavailable" }, { status: 503, headers: noCache });
    }
  },
} satisfies ExportedHandler<Env>;
