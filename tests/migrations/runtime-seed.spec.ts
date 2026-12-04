import { applyD1Migrations, env } from "cloudflare:test";
import type { D1Migration } from "@cloudflare/vitest-plugin";
import { beforeAll, expect, it } from "vitest";
const bindings = env as unknown as { DB: D1Database; TEST_MIGRATIONS: D1Migration[]; TEST_RUNTIME_SEED: string; TEST_ROLLBACKS: Record<string, string> };
beforeAll(async () => { await applyD1Migrations(bindings.DB, bindings.TEST_MIGRATIONS); });
it("seeds deterministic capability registrations without overwriting an existing lifecycle state", async () => {
  await bindings.DB.exec(bindings.TEST_RUNTIME_SEED);
  await bindings.DB.exec(bindings.TEST_RUNTIME_SEED);
  const records = await bindings.DB.prepare("SELECT id,status FROM icv_registry ORDER BY id").all();
  expect(records.results).toEqual([
    { id: "analysis-icv", status: "inactive" }, { id: "research-icv", status: "active" },
    { id: "review-icv", status: "inactive" }, { id: "writer-icv", status: "inactive" },
  ]);
  const capabilities = await bindings.DB.prepare("SELECT capability_name,default_icv_id FROM capability_registry ORDER BY capability_name").all();
  expect(capabilities.results).toEqual([
    { capability_name: "analysis", default_icv_id: "analysis-icv" }, { capability_name: "research", default_icv_id: "research-icv" },
    { capability_name: "review", default_icv_id: "review-icv" }, { capability_name: "writing", default_icv_id: "writer-icv" },
  ]);
  await bindings.DB.prepare("UPDATE icv_registry SET status='suspended' WHERE id='research-icv'").run();
  await bindings.DB.exec(bindings.TEST_RUNTIME_SEED);
  expect(await bindings.DB.prepare("SELECT status FROM icv_registry WHERE id='research-icv'").first()).toEqual({ status: "suspended" });
  await expect(bindings.DB.exec(bindings.TEST_ROLLBACKS["0029_capability_registry"]!)).rejects.toThrow(/CHECK/);
});
