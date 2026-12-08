import { boundedJson, publicWebUrl } from "./bemax/web/search.js";
import { approvedWebUrl } from "./bemax/web/domain-reader.js";
export { WebDomainReader } from "./bemax/web/domain-reader.js";

interface SearchEnv { BRAVE_SEARCH_API_KEY?: string; BROWSER?: Pick<BrowserRun, "quickAction">; WEB_DOMAIN_READER?: DurableObjectNamespace; WEB_ALLOWED_DOMAINS?: string }
const MAX_READ_PAGES = 1;
async function readPage(env: SearchEnv, url: string, query: string) {
  if (!env.WEB_DOMAIN_READER || !approvedWebUrl(url, env.WEB_ALLOWED_DOMAINS)) return { pageStatus: "unavailable" as const };
  try {
    const host = new URL(url).hostname.toLowerCase();
    const stub = env.WEB_DOMAIN_READER.get(env.WEB_DOMAIN_READER.idFromName(host));
    const response = await stub.fetch("https://reader.internal/read", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ url, query }) });
    if (!response.ok) return { pageStatus: "unavailable" as const };
    const data = await boundedJson(response, 32768);
    if (!data || typeof data !== "object") return { pageStatus: "unavailable" as const };
    const page = data as { pageStatus?: unknown; pageText?: unknown; truncated?: unknown; contentSha256?: unknown; fetchedAt?: unknown };
    if (page.pageStatus !== "read" || typeof page.pageText !== "string" || page.pageText.length > 4000 ||
        typeof page.contentSha256 !== "string" || !/^[a-f0-9]{64}$/.test(page.contentSha256) || typeof page.fetchedAt !== "string") return { pageStatus: "unavailable" as const };
    return { pageStatus: "read" as const, pageText: page.pageText, truncated: page.truncated === true, contentSha256: page.contentSha256, fetchedAt: page.fetchedAt };
  } catch { return { pageStatus: "unavailable" as const }; }
}
/** Private service-binding target for Brave's search index; no browser-facing credentials. */
export default {
  async fetch(request: Request, env: SearchEnv): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname !== "/search" || request.method !== "POST") return Response.json({ error: "Not found" }, { status: 404 });
    if (!env.BRAVE_SEARCH_API_KEY?.trim()) return Response.json({ error: "Web search not configured", code: "BRAVE_SEARCH_NOT_CONFIGURED" }, { status: 503 });
    const length = Number(request.headers.get("Content-Length") ?? 0);
    if (length > 2048) return Response.json({ error: "Request too large" }, { status: 413 });
    let payload: unknown;
    try { payload = await boundedJson(new Response(request.body), 2048); }
    catch { return Response.json({ error: "Invalid request" }, { status: 400 }); }
    const query = (payload as { query?: unknown })?.query;
    if (typeof query !== "string" || !query.trim() || query.length > 400) return Response.json({ error: "Invalid query" }, { status: 400 });
    const upstream = new URL("https://api.search.brave.com/res/v1/web/search");
    upstream.searchParams.set("q", query.trim()); upstream.searchParams.set("count", "5");
    try {
      const response = await fetch(upstream, { headers: { Accept: "application/json", "X-Subscription-Token": env.BRAVE_SEARCH_API_KEY }, signal: AbortSignal.timeout(8000), redirect: "manual" });
      if (response.status === 401 || response.status === 403) return Response.json({ error: "Web search unavailable", code: "BRAVE_SEARCH_AUTH_FAILED" }, { status: 503 });
      if (!response.ok) throw new Error("Search provider failed");
      const data = await boundedJson(response);
      const candidates = (data as { web?: { results?: unknown } })?.web?.results;
      if (!Array.isArray(candidates)) throw new Error("Invalid provider response");
      const results = candidates.slice(0, 10).flatMap((item: unknown) => {
        if (!item || typeof item !== "object") return [];
        const row = item as Record<string, unknown>; const link = publicWebUrl(row.url);
        if (!link || typeof row.title !== "string" || typeof row.description !== "string") return [];
        return [{ url: link, title: row.title.slice(0, 200), snippet: row.description.slice(0, 1200) }];
      });
      const pages = await Promise.all(results.slice(0, 5).map(async (result, index) => ({
        ...result,
        ...(env.BROWSER && index < MAX_READ_PAGES ? await readPage(env, result.url, query) : { pageStatus: "not_attempted" as const }),
      })));
      return Response.json({ results: pages }, { headers: { "Cache-Control": "no-store" } });
    } catch { return Response.json({ error: "Web search unavailable" }, { status: 503 }); }
  },
};
