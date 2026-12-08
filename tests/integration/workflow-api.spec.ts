import { applyD1Migrations, createExecutionContext, env, waitOnExecutionContext } from "cloudflare:test";
import type { D1Migration } from "@cloudflare/vitest-plugin";
import { beforeAll, describe, expect, it } from "vitest";
import worker from "../../apps/worker/src/index";
import type { Env } from "../../apps/worker/src/types";

const bindings = env as unknown as Env & { TEST_MIGRATIONS: D1Migration[] };
beforeAll(async () => { await applyD1Migrations(bindings.DB, bindings.TEST_MIGRATIONS); });
async function call(path: string, method = "GET", body?: unknown, token = "synthetic-test-token", requestId?: string) {
  const ctx = createExecutionContext();
  const key = requestId ?? (method === "POST" && path === "/api/workflows" ? crypto.randomUUID() : undefined);
  const response = await worker.fetch(new Request(`https://portal.test${path}`, {
    method, headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}), "Content-Type": "application/json", ...(key ? { "Idempotency-Key": key } : {}) },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  }), bindings, ctx);
  await waitOnExecutionContext(ctx);
  return response;
}
const research = { name: "Research sportsbook regulations in New York", type: "research", module: "max-sport" };

describe("supervised research workflow creation", () => {
  it("replays concurrent requests without creating another workflow and rejects key reuse for a different request", async () => {
    const [first, second] = await Promise.all([
      call("/api/workflows", "POST", research, "synthetic-test-token", "synthetic-request-1"),
      call("/api/workflows", "POST", research, "synthetic-test-token", "synthetic-request-1"),
    ]);
    expect([first.status, second.status].sort()).toEqual([200, 201]);
    const a = await first.json() as { workflowId: string };
    const b = await second.json() as { workflowId: string };
    expect(a.workflowId).toBe(b.workflowId);
    expect([first.headers.get("Idempotency-Replayed"), second.headers.get("Idempotency-Replayed")]).toContain("true");
    const conflict = await call("/api/workflows", "POST", { ...research, name: "A different research question" }, "synthetic-test-token", "synthetic-request-1");
    expect(conflict.status).toBe(409);
    const rows = await bindings.DB.prepare("SELECT workflow_id FROM workflows WHERE request_id=?").bind("synthetic-request-1").all();
    expect(rows.results).toHaveLength(1);
  });
  it("records a queued research request and both history events without claiming an assignment", async () => {
    const response = await call("/api/workflows", "POST", research);
    expect(response.status).toBe(201);
    const workflow = await response.json() as { workflowId: string; correlationId: string };
    expect(workflow).toMatchObject({ name: research.name, type: "research", status: "queued", assignedIcvs: [], steps: [] });
    const detail = await (await call(`/api/workflows/history/${workflow.workflowId}`)).json() as { workflow: unknown; transitions: unknown[] };
    expect(detail.workflow).toMatchObject({ workflowId: workflow.workflowId, correlationId: workflow.correlationId, type: "research", status: "queued" });
    expect(detail.transitions).toEqual([
      expect.objectContaining({ previousStatus: null, newStatus: "draft", actor: "governor", correlationId: workflow.correlationId }),
      expect.objectContaining({ previousStatus: "draft", newStatus: "queued", actor: "governor", correlationId: workflow.correlationId }),
    ]);
    const assignments = await bindings.DB.prepare("SELECT id FROM icv_assignments WHERE workflow_id=?").bind(workflow.workflowId).all();
    expect(assignments.results).toEqual([]);
  });
  it("retains draft creation for existing report clients and enforces Governor access", async () => {
    const report = await call("/api/workflows/create", "POST", { name: "Scouting report", module: "max-sport", workflow: "report-generation" });
    expect(report.status).toBe(201);
    expect(await report.json()).toMatchObject({ status: "draft", assignedIcvs: expect.arrayContaining(["research-icv"]) });
    expect((await call("/api/workflows", "POST", research, "")).status).toBe(401);
    expect((await call("/api/workflows", "POST", research, "synthetic-operator-token")).status).toBe(403);
    expect((await call("/api/workflows", "POST", { ...research, workflow: "report-generation" })).status).toBe(400);
  });
  it("rolls back creation and history if queueing fails", async () => {
    await bindings.DB.prepare(`CREATE TRIGGER fail_research_queue BEFORE UPDATE OF status ON workflows
      WHEN NEW.status='queued' AND json_extract(NEW.payload,'$.type')='research'
      BEGIN SELECT RAISE(ABORT,'synthetic queue failure'); END`).run();
    try {
      expect((await call("/api/workflows", "POST", { ...research, name: "Synthetic rollback request" })).status).toBe(503);
      const created = await bindings.DB.prepare("SELECT workflow_id FROM workflows WHERE name=?").bind("Synthetic rollback request").all();
      const events = await bindings.DB.prepare("SELECT id FROM workflow_history WHERE workflow_name=?").bind("Synthetic rollback request").all();
      expect(created.results).toEqual([]);
      expect(events.results).toEqual([]);
    } finally { await bindings.DB.prepare("DROP TRIGGER fail_research_queue").run(); }
  });
});
