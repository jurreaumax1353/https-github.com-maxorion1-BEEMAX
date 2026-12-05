import { applyD1Migrations, createExecutionContext, env, waitOnExecutionContext } from "cloudflare:test";
import type { D1Migration } from "@cloudflare/vitest-plugin";
import { beforeAll, describe, expect, it } from "vitest";
import Ajv2020 from "ajv/dist/2020.js";
import worker from "../src/index";
import { sha256 } from "../src/access";
import type { Env } from "../src/types";

const bindings = env as unknown as Env & { TEST_MIGRATIONS: D1Migration[]; TEST_ROLLBACKS: Record<string, string>; TEST_OPENAPI: string };
const path = "/api/sports/observations";
const governor = { Authorization: "Bearer synthetic-test-token", Origin: "http://localhost:5173" };
const operator = { Authorization: "Bearer synthetic-operator-token", Origin: "http://localhost:5173" };
const sample = { league: "NFL", gameDate: "2024-01-07", homeTeam: "Home example", awayTeam: "Away example", homeScore: 21, awayScore: 14, sourceUrl: "https://example.org/game" };
let otherEnv: Env;

async function request(init: RequestInit = {}, testEnv: Env = bindings) {
  const ctx = createExecutionContext();
  const response = await worker.fetch(new Request(`https://portal.test${path}`, init), testEnv, ctx);
  await waitOnExecutionContext(ctx);
  return response;
}
function post(body: unknown, key = "example-key-1", headers: Record<string, string> = governor): RequestInit {
  return { method: "POST", headers: { ...headers, "Content-Type": "application/json", "Idempotency-Key": key }, body: JSON.stringify(body) };
}

beforeAll(async () => {
  await applyD1Migrations(bindings.DB, bindings.TEST_MIGRATIONS);
  otherEnv = { ...bindings, STAFF_CREDENTIALS: JSON.stringify([{ id: "second-governor", role: "Governor", tokenSha256: await sha256("synthetic-second-governor") }]) };
});

describe("sports observations", () => {
  it("requires staff authentication and Governor write access", async () => {
    expect((await request()).status).toBe(401);
    expect((await request(post(sample, "operator-key", operator))).status).toBe(403);
    expect((await request({ headers: operator })).status).toBe(200);
  });

  it("stores a source reference, handles concurrent retries, and isolates staff identities", async () => {
    const responses = await Promise.all([request(post(sample)), request(post(sample))]);
    expect(responses.map((response) => response.status).sort()).toEqual([200, 201]);
    const bodies = await Promise.all(responses.map((response) => response.json() as Promise<{ observation: { id: string; sourceUrl: string }; replayed: boolean }>));
    const spec = JSON.parse(bindings.TEST_OPENAPI) as { components: unknown };
    const ajv = new Ajv2020({ strict: false });
    const validateResponse = ajv.compile({ $ref: "#/components/schemas/SportsObservationResponse", components: spec.components });
    for (const body of bodies) expect(validateResponse(body), JSON.stringify(validateResponse.errors)).toBe(true);
    expect(bodies[0]!.observation.id).toBe(bodies[1]!.observation.id);
    expect(bodies.map((body) => body.replayed).sort()).toEqual([false, true]);
    expect(bodies[0]!.observation.sourceUrl).toBe(sample.sourceUrl);
    expect((await request(post({ ...sample, homeScore: 99 }))).status).toBe(409);
    const mine = await request({ headers: governor });
    expect(mine.headers.get("Cache-Control")).toBe("no-store");
    const mineBody = await mine.json() as { items: unknown[] };
    const validatePage = ajv.compile({ $ref: "#/components/schemas/SportsObservationPage", components: spec.components });
    expect(validatePage(mineBody), JSON.stringify(validatePage.errors)).toBe(true);
    expect(mineBody.items).toHaveLength(1);
    const second = { Authorization: "Bearer synthetic-second-governor", Origin: "http://localhost:5173" };
    expect((await (await request({ headers: second }, otherEnv)).json() as { items: unknown[] }).items).toHaveLength(0);
    expect((await request(post(sample, "example-key-1", second), otherEnv)).status).toBe(201);
    expect((await (await request({ headers: second }, otherEnv)).json() as { items: unknown[] }).items).toHaveLength(1);
  });

  it("rejects invalid dates, scores, source references, keys and oversized payloads", async () => {
    for (const input of [
      { ...sample, gameDate: "2024-02-30" }, { ...sample, gameDate: "9999-01-01" },
      { ...sample, homeScore: -1 }, { ...sample, awayScore: 1.5 }, { ...sample, homeTeam: sample.awayTeam },
      { ...sample, sourceUrl: "http://example.org" }, { ...sample, sourceUrl: "https://example.org/?secret=token" },
      { ...sample, sourceUrl: "https://user:pass@example.org" }, { ...sample, extra: true },
    ]) expect((await request(post(input, crypto.randomUUID()))).status).toBe(400);
    expect((await request(post(sample, "short"))).status).toBe(400);
    expect((await request(post({ text: "x".repeat(5000) }, "oversize-key"))).status).toBe(413);
  });

  it("refuses rollback with data and reapplies the migration after an empty rollback", async () => {
    await expect(bindings.DB.exec(bindings.TEST_ROLLBACKS["0038_sports_observations"]!)).rejects.toThrow();
    expect(await bindings.DB.prepare("SELECT COUNT(*) AS n FROM sports_observations").first()).toEqual({ n: 2 });
    await bindings.DB.prepare("DELETE FROM sports_observations WHERE owner_id IN ('governor','second-governor')").run();
    await bindings.DB.exec(bindings.TEST_ROLLBACKS["0038_sports_observations"]!);
    await applyD1Migrations(bindings.DB, bindings.TEST_MIGRATIONS);
    expect((await request(post(sample, "after-rollback"))).status).toBe(201);
  });
});
