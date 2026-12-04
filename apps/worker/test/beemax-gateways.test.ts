import { afterEach, describe, expect, it, vi } from "vitest";
import modelGateway from "../src/beemax-model-gateway";
import webGateway from "../src/bemax-web-gateway";
import { hashExtractedText } from "../src/bemax/web/search";

afterEach(() => vi.unstubAllGlobals());

describe("private BEEMAX gateways", () => {
  it("reports missing or rejected Brave credentials without exposing upstream errors", async () => {
    const fetchMock = vi.fn(async () => new Response("synthetic-key: upstream detail", { status: 401 }));
    vi.stubGlobal("fetch", fetchMock);
    const request = () => new Request("https://binding.internal/search", { method: "POST", body: JSON.stringify({ query: "hello" }) });
    for (const key of [undefined, "   "]) {
      const response = await webGateway.fetch(request(), { BRAVE_SEARCH_API_KEY: key });
      expect(response.status).toBe(503);
      expect(await response.json()).toMatchObject({ code: "BRAVE_SEARCH_NOT_CONFIGURED" });
    }
    expect(fetchMock).not.toHaveBeenCalled();
    for (const status of [401, 403, 429]) {
      fetchMock.mockResolvedValueOnce(new Response("synthetic-key: upstream detail", { status }));
      const response = await webGateway.fetch(request(), { BRAVE_SEARCH_API_KEY: "synthetic-key" });
      expect(response.status).toBe(503);
      const data = await response.text();
      expect(data).not.toContain("synthetic-key");
      expect(data).not.toContain("upstream detail");
      expect(JSON.parse(data).code).toBe(status === 429 ? undefined : "BRAVE_SEARCH_AUTH_FAILED");
    }
  });
  it("uses the fixed search index and rejects unsafe result links", async () => {
    const fetchMock = vi.fn(async (_url: URL, options: RequestInit) => {
      expect(options.redirect).toBe("manual");
      expect((options.headers as Record<string, string>)["X-Subscription-Token"]).toBe("synthetic-key");
      return Response.json({ web: { results: [
        { title: "Reference", url: "https://news.example.org/story", description: "A snippet" },
        { title: "Private", url: "https://127.0.0.1/private", description: "hidden" },
      ] } });
    });
    vi.stubGlobal("fetch", fetchMock);
    const request = () => new Request("https://binding.internal/search", { method: "POST", body: JSON.stringify({ query: "example question" }) });
    expect((await webGateway.fetch(request(), {})).status).toBe(503);
    const response = await webGateway.fetch(request(), { BRAVE_SEARCH_API_KEY: "synthetic-key" });
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ results: [{ title: "Reference", url: "https://news.example.org/story", snippet: "A snippet", pageStatus: "not_attempted" }] });
    expect(String(fetchMock.mock.calls[0][0])).toContain("https://api.search.brave.com/res/v1/web/search?");
  });
  it("reads only approved results through the shared domain reader", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => Response.json({ web: { results: [
      { title: "Article", url: "https://news.example.org/article?x=1", description: "Short search excerpt" },
      { title: "Other", url: "https://news.example.org/other", description: "Other excerpt" },
    ] } })));
    const text = "Synthetic approved page text";
    const read = vi.fn(async () => Response.json({ pageStatus: "read", pageText: text, truncated: false,
      contentSha256: await hashExtractedText(text), fetchedAt: new Date().toISOString() }));
    const namespace = { idFromName: vi.fn(() => "id"), get: vi.fn(() => ({ fetch: read })) } as unknown as DurableObjectNamespace;
    const request = () => new Request("https://binding.internal/search", { method: "POST", body: JSON.stringify({ query: "test" }) });
    const env = { BRAVE_SEARCH_API_KEY: "synthetic-key", BROWSER: {} as Pick<BrowserRun, "quickAction">, WEB_DOMAIN_READER: namespace, WEB_ALLOWED_DOMAINS: "news.example.org" };
    const data = await (await webGateway.fetch(request(), env)).json() as { results: { pageStatus: string; pageText?: string; contentSha256?: string }[] };
    expect(data.results[0]).toMatchObject({ pageStatus: "read", pageText: text, contentSha256: await hashExtractedText(text) });
    expect(data.results[1]!.pageStatus).toBe("not_attempted");
    expect(read).toHaveBeenCalledTimes(1);
    const blocked = await (await webGateway.fetch(request(), { ...env, WEB_ALLOWED_DOMAINS: "other.example.org" })).json() as { results: { pageStatus: string }[] };
    expect(blocked.results[0]!.pageStatus).toBe("unavailable");
    expect(read).toHaveBeenCalledTimes(1);
  });
  it("forwards owned-model calls only to the configured origin without following redirects", async () => {
    const fetchMock = vi.fn(async (_url: URL, options: RequestInit) => {
      expect(options.redirect).toBe("manual");
      expect((options.headers as Record<string, string>).Authorization).toBe("Bearer synthetic-token");
      return Response.json({ providerId: "beemax", operationId: "op", healthy: true });
    });
    vi.stubGlobal("fetch", fetchMock);
    const request = () => new Request("https://binding.internal/health", { method: "POST", body: JSON.stringify({ providerId: "beemax", operationId: "op" }) });
    expect((await modelGateway.fetch(request(), { BEEMAX_MODEL_ORIGIN: "http://public.example.org", BEEMAX_MODEL_TOKEN: "synthetic-token" })).status).toBe(503);
    const response = await modelGateway.fetch(request(), { BEEMAX_MODEL_ORIGIN: "https://model.example.org", BEEMAX_MODEL_TOKEN: "synthetic-token" });
    expect(response.status).toBe(200);
    expect(String(fetchMock.mock.calls[0][0])).toBe("https://model.example.org/health");
  });
});
