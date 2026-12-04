import { applyD1Migrations, createExecutionContext, env, waitOnExecutionContext } from "cloudflare:test";
import type { D1Migration } from "@cloudflare/vitest-plugin";
import { beforeAll, describe, expect, it, vi } from "vitest";
import worker from "../src/index";
import type { Env } from "../src/types";
import { D1MemoryRepository } from "../src/bemax/retrieval/d1-repository";
import { MemoryGraph } from "../src/bemax/memory-graph/graph";
import { MemoryRetriever } from "../src/bemax/memory-graph/retrieval";

const bindings = env as unknown as Env & { TEST_MIGRATIONS: D1Migration[] };
const query = "Create a workflow: Research sportsbook regulations in New York";
const longQuery = "long phrase ".repeat(15).trim();
beforeAll(async () => {
  await applyD1Migrations(bindings.DB, bindings.TEST_MIGRATIONS);
  const repository = new D1MemoryRepository(bindings.DB);
  for (const [id, ownerId, content] of [
    ["matching", "owner-a", query], ["matching-other", "owner-b", query],
    ["long", "owner-a", longQuery], ["special", "owner-a", "literal 100%_\\ marker"],
    ["wildcard-decoy", "owner-a", "literal 100xy marker"],
  ]) {
    await repository.save({ id: id!, ownerId: ownerId!, type: "conversation", label: id!, content: content!, createdAt: "2026-01-01T00:00:00.000Z" });
  }
});

describe("D1 memory search", () => {
  const searches = [
    { name: "repository", search: (query: string) => new D1MemoryRepository(bindings.DB).search(query, "owner-a") },
    { name: "graph retriever", search: (query: string) => new MemoryRetriever(bindings.DB, new MemoryGraph(bindings.DB)).search({ query, ownerId: "owner-a" }) },
  ];
  for (const { name, search } of searches) {
    it(`${name} finds a full workflow request only within its owner`, async () => {
      expect((await search(query)).map((row) => row.id)).toEqual(["matching"]);
      expect((await search(query.toUpperCase())).map((row) => row.id)).toEqual(["matching"]);
      expect((await search(longQuery)).map((row) => row.id)).toEqual(["long"]);
    });
    it(`${name} matches SQL wildcard characters literally`, async () => {
      expect((await search("100%_\\")).map((row) => row.id)).toEqual(["special"]);
    });
  }
  it("handles the long request through both memory and authenticated chat endpoints", async () => {
    const memory = new D1MemoryRepository(bindings.DB);
    await memory.save({ id: "governor-match", ownerId: "governor", type: "conversation", label: "Synthetic", content: query, createdAt: "2026-01-01T00:00:00.000Z" });
    const model = vi.fn(async (_url: string, init: RequestInit) => {
      const input = JSON.parse(init.body as string);
      expect(input.input.messages[0].content).toContain(query);
      expect(input.input.messages[0].content).toContain("governor-match");
      return Response.json({ providerId: input.providerId, operationId: input.operationId, costUsd: 0,
        output: { text: "Synthetic answer" }, modelVersion: "0.1.0", checkpointSha256: "a".repeat(64),
        inferenceEvent: { id: "evt", type: "bemax.inference.completed", source: "beemax-model", version: "1.0.0",
          timestamp: 1, entityId: input.operationId, dependencies: [], payload: { model_version: "0.1.0", checkpoint_sha256: "a".repeat(64), latency_ms: 1, prompt_tokens: 2, completion_tokens: 3 } } });
    });
    const extra: Partial<Env> = { INTELLIGENCE_PROVIDERS: JSON.stringify([{ id: "beemax", name: "BEEMAX", type: "beemax", models: ["beemax-prototype"], capabilities: ["reasoning"], credentialConfigured: true, enabled: true, budgetUsd: 5, staleAfterMs: 60000 }]),
      BEEMAX_MODEL: { fetch: model } as unknown as Fetcher };
    async function call(path: string, method = "GET", body?: unknown) {
      const ctx = createExecutionContext();
      const response = await worker.fetch(new Request(`https://portal.test${path}`, { method,
        headers: { Authorization: "Bearer synthetic-test-token", "Content-Type": "application/json" },
        ...(body === undefined ? {} : { body: JSON.stringify(body) }) }), { ...bindings, ...extra }, ctx);
      await waitOnExecutionContext(ctx);
      return response;
    }
    const retrieved = await call(`/api/bemax/memory?q=${encodeURIComponent(query)}`);
    expect(retrieved.status).toBe(200);
    expect(await retrieved.json()).toEqual([expect.objectContaining({ id: "governor-match", content: query })]);
    const conversation = await call("/api/bemax/conversations", "POST", {});
    const { id } = await conversation.json() as { id: string };
    const chat = await call("/api/bemax/chat", "POST", { conversationId: id, message: query });
    expect(chat.status).toBe(200);
    expect(await chat.json()).toMatchObject({ response: "Synthetic answer" });
    expect(model).toHaveBeenCalledOnce();
  });
});
