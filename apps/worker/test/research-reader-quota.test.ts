import { afterEach, describe, expect, it, vi } from "vitest";
import { ResearchReaderQuota } from "../src/research-reader-quota";

afterEach(() => vi.restoreAllMocks());

function setup(limit?: string) {
  const storage = new Map<string, unknown>();
  let chain: Promise<unknown> = Promise.resolve();
  const state = { storage: { get: async (key: string) => storage.get(key), put: async (key: string, value: unknown) => { storage.set(key, value); } },
    blockConcurrencyWhile<T>(fn: () => Promise<T>) { const pending = chain.then(fn); chain = pending.catch(() => {}); return pending; } } as unknown as DurableObjectState;
  const quota = new ResearchReaderQuota(state, { RESEARCH_READER_DAILY_LIMIT: limit });
  const reserve = () => quota.fetch(new Request("https://quota.internal/reserve", { method: "POST" }));
  return { reserve, storage };
}

describe("research reader daily limit", () => {
  it("defaults to no reads and fails closed on invalid configuration or state", async () => {
    expect((await setup().reserve()).status).toBe(429);
    for (const limit of ["-1", "1.5", "10001", "invalid"]) expect((await setup(limit).reserve()).status).toBe(503);
    const broken = setup("2"); broken.storage.set("quota", { day: "tomorrow", used: 0 });
    expect((await broken.reserve()).status).toBe(503);
  });
  it("serializes reservations across callers and resets on the next UTC day", async () => {
    let now = Date.parse("2026-12-05T23:59:59.000Z"); vi.spyOn(Date, "now").mockImplementation(() => now);
    const { reserve } = setup("2");
    const responses = await Promise.all([reserve(), reserve(), reserve(), reserve()]);
    expect(responses.map((response) => response.status).sort()).toEqual([204, 204, 429, 429]);
    expect(responses.find((response) => response.status === 429)?.headers.get("Retry-After")).toBe("1");
    now += 1000;
    expect((await reserve()).status).toBe(204);
  });
});
