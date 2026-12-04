import { afterEach, describe, expect, it, vi } from "vitest";
import gateway, { ExaSearchQuota } from "../src/exa-web-gateway";
import { searchWeb } from "../src/bemax/web/search";
import type { Env } from "../src/types";

afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });

function setup(limit = "1") {
  const data = new Map<string, unknown>();
  let chain: Promise<unknown> = Promise.resolve();
  const state = {
    storage: { get: async (key: string) => data.get(key), put: async (key: string, value: unknown) => { data.set(key, value); } },
    blockConcurrencyWhile<T>(fn: () => Promise<T>) { const next = chain.then(fn); chain = next.catch(() => {}); return next; },
  } as unknown as DurableObjectState;
  const quota = new ExaSearchQuota(state, { EXA_MONTHLY_SEARCH_LIMIT: limit });
  const namespace = { idFromName: () => "quota", get: () => ({ fetch: (url: string, init: RequestInit) => quota.fetch(new Request(url, init)) }) } as unknown as DurableObjectNamespace;
  const config = { EXA_SEARCH_ENABLED: "true", EXA_API_KEY: "synthetic-key", EXA_SEARCH_QUOTA: namespace };
  const binding = { fetch: (url: string, init: RequestInit) => gateway.fetch(new Request(url, init), config) } as unknown as Fetcher;
  const request = (query: string) => new Request("https://web.internal/search", { method: "POST", body: JSON.stringify({ query }) });
  return { config, binding, request, data };
}

describe("Exa free-tier BEEMAX web search", () => {
  it("bounds concurrent searches and returns cached snippets through the existing BEEMAX contract", async () => {
    const { config, binding, request } = setup();
    const upstream = vi.fn(async (_url: string, init: RequestInit) => {
      expect(_url).toBe("https://api.exa.ai/search");
      expect(init.redirect).toBe("manual");
      expect(new Headers(init.headers).get("x-api-key")).toBe("synthetic-key");
      expect(JSON.parse(String(init.body))).toEqual({ query: "Synthetic question", type: "lite", numResults: 5, contents: { highlights: true }, objective: "Rank sources that directly answer the user's question first, exclude unrelated pages, and return relevant passages." });
      return Response.json({ results: [
        { url: "https://agency.gov/rules", title: "Synthetic source", highlights: ["Synthetic cached text"] },
        { url: "http://127.0.0.1/private", title: "Unsafe", highlights: ["Not allowed"] },
      ] });
    });
    vi.stubGlobal("fetch", upstream);
    const responses = await Promise.all([gateway.fetch(request("Synthetic question"), config), gateway.fetch(request("Synthetic question"), config)]);
    expect(responses.map((r) => r.status).sort()).toEqual([200, 429]);
    expect(upstream).toHaveBeenCalledOnce();
    const successful = responses.find((r) => r.status === 200)!;
    expect(await successful.json()).toEqual({ results: [{ url: "https://agency.gov/rules", title: "Synthetic source", snippet: "Synthetic cached text", pageStatus: "not_attempted" }] });
    const exhausted = await searchWeb({ BEEMAX_WEB_SEARCH: binding } as Env, "Synthetic question").catch((error: Error) => error.message);
    expect(exhausted).toContain("Web search limit reached");
    expect(upstream).toHaveBeenCalledOnce();
  });
  it("fails closed without a valid quota or credentials", async () => {
    const { config, request } = setup("2001");
    const upstream = vi.fn(); vi.stubGlobal("fetch", upstream);
    expect((await gateway.fetch(request("hello"), config)).status).toBe(503);
    expect((await gateway.fetch(request("hello"), { ...config, EXA_API_KEY: "" })).status).toBe(503);
    expect((await gateway.fetch(request("hello"), { ...config, EXA_SEARCH_ENABLED: "false" })).status).toBe(503);
    expect(upstream).not.toHaveBeenCalled();
  });
  it("returns linked search snippets without claiming to have read the page", async () => {
    const { binding } = setup("2");
    vi.stubGlobal("fetch", vi.fn(async () => Response.json({ results: [{ url: "https://agency.gov/rules", title: "Agency", highlights: ["Cached source excerpt"] }] })));
    const results = await searchWeb({ BEEMAX_WEB_SEARCH: binding } as Env, "synthetic query");
    expect(results).toMatchObject([{ url: "https://agency.gov/rules", snippet: "Cached source excerpt", pageStatus: "not_attempted" }]);
    expect(results[0]).not.toHaveProperty("fetchedAt");
  });
  it("does not release quota after an uncertain provider outcome", async () => {
    const { config, request } = setup();
    const upstream = vi.fn(async () => { throw new Error("synthetic timeout"); }); vi.stubGlobal("fetch", upstream);
    expect((await gateway.fetch(request("hello"), config)).status).toBe(503);
    expect((await gateway.fetch(request("hello"), config)).status).toBe(429);
    expect(upstream).toHaveBeenCalledOnce();
  });
  it("rejects oversized provider responses before SDK parsing", async () => {
    const { config, request } = setup();
    vi.stubGlobal("fetch", vi.fn(async () => Response.json({ results: [{ text: "x".repeat(262144) }] })));
    expect((await gateway.fetch(request("hello"), config)).status).toBe(503);
  });
  it("renews the quota at the start of the next UTC month", async () => {
    vi.useFakeTimers();
    try {
      vi.setSystemTime(new Date("2026-12-31T23:59:50Z"));
      const { config, request } = setup();
      const upstream = vi.fn(async () => Response.json({ results: [] })); vi.stubGlobal("fetch", upstream);
      expect((await gateway.fetch(request("hello"), config)).status).toBe(200);
      expect((await gateway.fetch(request("hello"), config)).status).toBe(429);
      vi.setSystemTime(new Date("2027-01-01T00:00:01Z"));
      expect((await gateway.fetch(request("hello"), config)).status).toBe(200);
      expect(upstream).toHaveBeenCalledTimes(2);
    } finally { vi.useRealTimers(); }
  });
});
