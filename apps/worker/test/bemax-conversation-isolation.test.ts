import { applyD1Migrations, createExecutionContext, env, waitOnExecutionContext } from "cloudflare:test";
import type { D1Migration } from "@cloudflare/vitest-plugin";
import { beforeAll, expect, it } from "vitest";
import worker from "../src/index";
import { ConversationRepository } from "../src/bemax/conversation/repository";
import type { Env } from "../src/types";

const bindings = env as unknown as Env & { TEST_MIGRATIONS: D1Migration[] };
beforeAll(async () => { await applyD1Migrations(bindings.DB, bindings.TEST_MIGRATIONS); });

async function call(path: string, token: string, body?: unknown) {
  const ctx = createExecutionContext();
  const response = await worker.fetch(new Request(`https://portal.test${path}`, {
    method: body === undefined ? "GET" : "POST",
    headers: { Authorization: `Bearer ${token}`, Origin: "http://localhost:5173", "Content-Type": "application/json" },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  }), bindings, ctx);
  await waitOnExecutionContext(ctx);
  return response;
}

it("lists and reads conversations only for their owner", async () => {
  const governor = "synthetic-test-token", operator = "synthetic-operator-token";
  const ownResponse = await call("/api/bemax/conversations", governor, { title: "Governor" });
  expect(ownResponse.status).toBe(201);
  const own = await ownResponse.json() as { id: string };
  const other = await new ConversationRepository(bindings.DB).create({ ownerId: "operator", title: "Operator" });
  expect(own.id).toBeTruthy(); expect(other.id).toBeTruthy(); expect(own.id).not.toBe(other.id);
  const listResponse = await call("/api/bemax/conversations", governor);
  expect(listResponse.status).toBe(200);
  const list = await listResponse.json() as { id: string }[];
  expect(list.map(item => item.id)).toContain(own.id);
  expect(list.map(item => item.id)).not.toContain(other.id);
  const operatorListResponse = await call("/api/bemax/conversations", operator);
  expect(operatorListResponse.status).toBe(200);
  const operatorList = await operatorListResponse.json() as { id: string }[];
  expect(operatorList.map(item => item.id)).toContain(other.id);
  expect(operatorList.map(item => item.id)).not.toContain(own.id);
  expect((await call(`/api/bemax/conversations/${other.id}/messages`, governor)).status).toBe(404);
  expect((await call(`/api/bemax/conversations/${own.id}/messages`, operator)).status).toBe(404);
  expect((await call(`/api/bemax/conversations/${other.id}/messages`, operator)).status).toBe(200);
  expect((await call(`/api/bemax/conversations/${own.id}/messages`, governor)).status).toBe(200);
});
