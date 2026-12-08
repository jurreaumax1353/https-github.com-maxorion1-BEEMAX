import { afterEach, describe, expect, it, vi } from "vitest";
import { approvedWebUrl, WebDomainReader } from "../src/bemax/web/domain-reader";
import { hashExtractedText } from "../src/bemax/web/search";

afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });
function makeReader(robots: Response) {
  const data = new Map<string, unknown>();
  let chain: Promise<unknown> = Promise.resolve();
  const state = { storage: { get: async (key: string) => data.get(key), put: async (key: string, value: unknown) => { data.set(key, value); } },
    blockConcurrencyWhile<T>(fn: () => Promise<T>) { const pending = chain.then(fn); chain = pending.catch(() => {}); return pending; } } as unknown as DurableObjectState;
  const getRobots = vi.fn(async () => robots.clone());
  vi.stubGlobal("fetch", getRobots);
  const quickAction = vi.fn(async (_action: string, options: { url: string; userAgent: string; setJavaScriptEnabled: boolean; allowRequestPattern: string[] }) => {
    expect(options.userAgent).toBe("MAXInternet");
    expect(options.setJavaScriptEnabled).toBe(false);
    expect(new RegExp(options.allowRequestPattern[0]!.slice(1, -1)).test(options.url)).toBe(true);
    expect(new RegExp(options.allowRequestPattern[0]!.slice(1, -1)).test("https://127.0.0.1/private")).toBe(false);
    return Response.json({ success: true, result: "Synthetic extracted text." });
  });
  const reader = new WebDomainReader(state, { WEB_ALLOWED_DOMAINS: "news.example.org", BROWSER: { quickAction } as unknown as Pick<BrowserRun, "quickAction"> });
  const read = (url = "https://news.example.org/allowed") => reader.fetch(new Request("https://reader.internal/read", { method: "POST", body: JSON.stringify({ url, query: "synthetic" }) }));
  return { read, quickAction, getRobots };
}

describe("approved, rate-limited page reading", () => {
  it("restricts reads to exact approved public HTTPS hosts", () => {
    expect(approvedWebUrl("https://news.example.org/article", "news.example.org")).toBe("https://news.example.org/article");
    for (const url of ["https://sub.news.example.org/", "http://news.example.org/", "https://127.0.0.1/", "https://news.example.org:444/", "https://news.example.org/a%2Fb"])
      expect(approvedWebUrl(url, "news.example.org")).toBeUndefined();
    expect(approvedWebUrl("https://news.example.org/", undefined)).toBeUndefined();
  });
  it("loads robots, honors crawl delay, serializes claims and hashes the extracted page", async () => {
    let now = Date.now(); vi.spyOn(Date, "now").mockImplementation(() => now);
    const reader = makeReader(new Response("User-agent: MAXInternet\nDisallow: /private\nAllow: /private/public\nCrawl-delay: 30\n"));
    expect((await reader.read()).status).toBe(429);
    expect(reader.getRobots).toHaveBeenCalledOnce();
    expect(reader.quickAction).not.toHaveBeenCalled();
    now += 29_000;
    expect((await reader.read()).status).toBe(429);
    now += 1001;
    expect((await reader.read("https://news.example.org/private")).status).toBe(403);
    expect((await reader.read("https://news.example.org/pr%69vate")).status).toBe(403);
    const [first, second] = await Promise.all([reader.read(), reader.read()]);
    expect([first.status, second.status].sort()).toEqual([200, 429]);
    const payload = await (first.status === 200 ? first : second).json();
    expect(payload).toMatchObject({ pageStatus: "read", contentSha256: await hashExtractedText("Synthetic extracted text.") });
    expect(reader.quickAction).toHaveBeenCalledOnce();
    now += 30_001;
    expect((await reader.read("https://news.example.org/private/public")).status).toBe(200);
  });
  it("fails closed when robots is inaccessible or redirects", async () => {
    for (const status of [301, 403, 429, 500]) {
      const reader = makeReader(new Response(null, { status }));
      expect((await reader.read()).status).toBe(503);
      expect(reader.quickAction).not.toHaveBeenCalled();
    }
  });
  it("allows a missing robots file only after the rate limit", async () => {
    let now = Date.now(); vi.spyOn(Date, "now").mockImplementation(() => now);
    const reader = makeReader(new Response(null, { status: 404 }));
    expect((await reader.read()).status).toBe(429);
    now += 10_001;
    expect((await reader.read()).status).toBe(200);
  });
  it("fails closed for oversized robots files", async () => {
    const reader = makeReader(new Response("x".repeat(512_001)));
    expect((await reader.read()).status).toBe(503);
    expect(reader.quickAction).not.toHaveBeenCalled();
  });
  it("normalizes encoded robots rules and honors the largest declared delay", async () => {
    let now = Date.now(); vi.spyOn(Date, "now").mockImplementation(() => now);
    const reader = makeReader(new Response("User-agent: MAXInternet\nDisallow: /pri%76ate\nCrawl-delay: 20\nUser-agent: other\nCrawl-delay: 40\n"));
    expect((await reader.read()).status).toBe(429);
    now += 20_001;
    expect((await reader.read()).status).toBe(429);
    now += 20_000;
    expect((await reader.read("https://news.example.org/private")).status).toBe(403);
    expect((await reader.read()).status).toBe(200);
  });
  it("fails closed on invalid or excessive crawl delays", async () => {
    for (const delay of ["no", "-1", "86401"]) {
      const reader = makeReader(new Response(`User-agent: *\nCrawl-delay: ${delay}\n`));
      expect((await reader.read()).status).toBe(503);
      expect(reader.quickAction).not.toHaveBeenCalled();
    }
  });
});
