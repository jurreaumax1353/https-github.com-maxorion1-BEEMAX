import { applyD1Migrations, createExecutionContext, env, waitOnExecutionContext } from "cloudflare:test";
import type { D1Migration } from "@cloudflare/vitest-plugin";
import { beforeAll, describe, expect, it } from "vitest";
import worker from "../../apps/worker/src/index";
import { recoverResearchExecutions } from "../../apps/worker/src/research-execution";
import type { Env } from "../../apps/worker/src/types";

const bindings = env as unknown as Env & { TEST_MIGRATIONS: D1Migration[] };
beforeAll(async () => { await applyD1Migrations(bindings.DB, bindings.TEST_MIGRATIONS); });
async function call(path: string, method = "GET", body?: unknown, token = "synthetic-test-token", key = crypto.randomUUID()) {
  const ctx = createExecutionContext();
  const response = await worker.fetch(new Request(`https://portal.test${path}`, { method,
    headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(method === "POST" ? { "Idempotency-Key": key } : {}), "Content-Type": "application/json" },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }) }), { ...bindings, ENV: "test", ENVIRONMENT: "test" }, ctx);
  await waitOnExecutionContext(ctx);
  return response;
}
async function workflow() {
  const response = await call("/api/workflows", "POST", { name: "Research synthetic regulations", type: "research", module: "max-sport" });
  expect(response.status).toBe(201);
  return (await response.json() as { workflowId: string }).workflowId;
}
async function activateResearch() {
  const now = new Date().toISOString();
  await bindings.DB.prepare("INSERT OR IGNORE INTO icv_registry(id,name,role,domain,status,supervisor,created_at,updated_at,updated_by) VALUES('research-icv','Research ICV','research','global','inactive','bemax',?,?,'governor')").bind(now, now).run();
  await bindings.DB.prepare("UPDATE icv_registry SET status='active',updated_at=?,updated_by='governor' WHERE id='research-icv' AND status='inactive'").bind(now).run();
}
async function prepared() {
  await activateResearch();
  const id = await workflow();
  expect((await call(`/api/workflows/${id}/resolve`, "POST")).status).toBe(200);
  const response = await call("/api/assignments", "POST", { workflowId: id, icvId: "research-icv" });
  expect(response.status).toBe(201);
  return { workflowId: id, assignmentId: (await response.json() as { assignmentId: string }).assignmentId };
}

describe("supervised research demonstration", () => {
  it("does not enable runtime mutations in production before the release gates pass", async () => {
    const ctx = createExecutionContext();
    const response = await worker.fetch(new Request("https://portal.test/api/workflows/example/resolve", { method: "POST", headers: {
      Authorization: "Bearer synthetic-test-token", "Idempotency-Key": "synthetic-production-key" } }), { ...bindings, ENV: "production", ENVIRONMENT: "production" }, ctx);
    await waitOnExecutionContext(ctx);
    expect(response.status).toBe(503);
    expect(await response.json()).toMatchObject({ code: "RUNTIME_003", retriable: false });
  });
  it("persists an assignment, claims it once, and automatically completes a labelled demonstration", async () => {
    const { workflowId, assignmentId } = await prepared();
    expect((await call(`/api/runtime/assignments/${assignmentId}/execute`, "POST")).status).toBe(409);
    expect((await call(`/api/assignments/${assignmentId}/accept`, "POST")).status).toBe(200);
    const claims = await Promise.all([call(`/api/runtime/assignments/${assignmentId}/execute`, "POST"), call(`/api/runtime/assignments/${assignmentId}/execute`, "POST")]);
    expect(claims.map((r) => r.status).sort()).toEqual([200, 409]);
    const result = await (await call(`/api/results/${workflowId}`)).json() as { summary: string; payload: { demonstration: boolean; findings: unknown[] } };
    expect(result.summary).toContain("no research was performed");
    expect(result.payload).toEqual(expect.objectContaining({ demonstration: true, findings: [] }));
    const completed = await (await call(`/api/workflows/history/${workflowId}`)).json() as { workflow: { status: string }; transitions: { newStatus: string; actor: string }[] };
    expect(completed.workflow.status).toBe("completed");
    expect(completed.transitions.map((x) => x.newStatus)).toEqual(["draft", "queued", "running", "review", "completed"]);
    expect(completed.transitions.at(-1)?.actor).toBe("runtime-demonstration");
    const runtime = await (await call(`/api/runtime/workflows/${workflowId}`)).json() as { assignments: { status: string }[]; events: { event_type: string }[] };
    expect(runtime.assignments[0]?.status).toBe("completed");
    expect(runtime.events.map((x) => x.event_type)).toEqual(["workflow_created", "capability_resolved", "assignment_created", "assignment_accepted", "execution_started", "result_stored", "workflow_completed"]);
    expect((await bindings.DB.prepare("SELECT COUNT(*) AS n FROM workflow_results WHERE workflow_id=?").bind(workflowId).first<{ n: number }>())?.n).toBe(1);
  });

  it("denies non-Governor execution and records the denial", async () => {
    const response = await call("/api/runtime/assignments/example/execute", "POST", undefined, "synthetic-operator-token");
    expect(response.status).toBe(403);
    expect(await response.json()).toMatchObject({ code: "AUTHZ_001" });
    const audit = await bindings.DB.prepare("SELECT event_type FROM security_audit WHERE actor='operator' AND event_type='permission_denied'").first();
    expect(audit).not.toBeNull();
  });

  it("preserves existing queue routes and resolves reserved workflow IDs through the runtime path", async () => {
    await activateResearch();
    const now = new Date().toISOString();
    const draft = { workflowId: "resolve", name: "Reserved path test", module: "max-sport", status: "draft", progress: 0,
      assignedIcvs: [], steps: [], createdAt: now, createdBy: "governor", correlationId: "route-correlation" };
    await bindings.DB.prepare(`INSERT INTO workflows(workflow_id,name,module_name,status,progress,correlation_id,created_by,created_at,updated_at,updated_by,revision,payload)
      VALUES(?,?,?,?,?,?,?,?,?,?,1,?)`).bind(draft.workflowId, draft.name, draft.module, draft.status, 0, draft.correlationId, "governor", now, now, "governor", JSON.stringify(draft)).run();
    expect((await call("/api/workflows/queue/resolve", "POST")).status).toBe(200);
    const reserved = { ...draft, workflowId: "queue", type: "research", status: "queued" };
    await bindings.DB.prepare(`INSERT INTO workflows(workflow_id,name,module_name,status,progress,correlation_id,created_by,created_at,updated_at,updated_by,revision,payload)
      VALUES(?,?,?,?,?,?,?,?,?,?,1,?)`).bind(reserved.workflowId, reserved.name, reserved.module, reserved.status, 0, "reserved-correlation", "governor", now, now, "governor", JSON.stringify(reserved)).run();
    expect((await call("/api/runtime/workflows/queue/resolve", "POST")).status).toBe(200);
  });

  it("rejects inactive research registrations and completion without a result", async () => {
    await activateResearch();
    const workflowId = await workflow();
    await bindings.DB.prepare("UPDATE icv_registry SET status='suspended',updated_at=? WHERE id='research-icv'").bind(new Date().toISOString()).run();
    try {
      const resolution = await call(`/api/workflows/${workflowId}/resolve`, "POST");
      expect(resolution.status).toBe(409);
      expect(await resolution.json()).toMatchObject({ code: "ICV_001" });
      expect((await call(`/api/workflows/${workflowId}/complete`, "POST", { reason: "No result" })).status).toBe(409);
      const current = await (await call(`/api/workflows/${workflowId}`)).json();
      expect(current).toMatchObject({ status: "queued" });
      expect(await bindings.DB.prepare("SELECT id FROM research_runtime_events WHERE workflow_id=? AND event_type='resolution_failed'").bind(workflowId).first()).not.toBeNull();
      expect(await bindings.DB.prepare("SELECT id FROM security_audit WHERE event_type='resolution_failed' AND details LIKE ?").bind(`%${workflowId}%`).first()).not.toBeNull();
    } finally { await bindings.DB.prepare("UPDATE icv_registry SET status='active',updated_at=? WHERE id='research-icv'").bind(new Date().toISOString()).run(); }
  });

  it("allows one active assignment under concurrent distinct requests", async () => {
    await activateResearch();
    const workflowId = await workflow();
    await call(`/api/runtime/workflows/${workflowId}/resolve`, "POST");
    const requests = await Promise.all([
      call("/api/assignments", "POST", { workflowId, icvId: "research-icv" }),
      call("/api/assignments", "POST", { workflowId, icvId: "research-icv" }),
    ]);
    expect(requests.map((response) => response.status).sort()).toEqual([201, 409]);
    expect((await bindings.DB.prepare("SELECT COUNT(*) AS n FROM research_assignment_slots WHERE workflow_id=?").bind(workflowId).first<{ n: number }>())?.n).toBe(1);
  });

  it("deduplicates concurrent result submissions and preserves the original", async () => {
    const { workflowId, assignmentId } = await prepared();
    await call(`/api/assignments/${assignmentId}/accept`, "POST");
    const now = new Date().toISOString();
    await bindings.DB.prepare("INSERT INTO research_executions(id,assignment_id,workflow_id,actor,request_id,status,started_at,expires_at) VALUES(?,?,?,?,?,'running',?,?)")
      .bind(crypto.randomUUID(), assignmentId, workflowId, "governor", crypto.randomUUID(), now, now).run();
    const body = { summary: "Synthetic manually submitted result", payload: { findings: [] } };
    const responses = await Promise.all([
      call(`/api/runtime/assignments/${assignmentId}/result`, "POST", body, "synthetic-test-token", "synthetic-result-key"),
      call(`/api/runtime/assignments/${assignmentId}/result`, "POST", body, "synthetic-test-token", "synthetic-result-key"),
    ]);
    expect(responses.map((x) => x.status).sort()).toEqual([200, 201]);
    const outputs = await Promise.all(responses.map((x) => x.json() as Promise<{ resultId: string; replayed: boolean }>));
    expect(outputs[0]?.resultId).toBe(outputs[1]?.resultId);
    expect(outputs.map((x) => x.replayed).sort()).toEqual([false, true]);
    const mismatch = await call(`/api/runtime/assignments/${assignmentId}/result`, "POST", { ...body, summary: "Altered" }, "synthetic-test-token", "synthetic-result-key");
    expect(mismatch.status).toBe(409);
    expect((await bindings.DB.prepare("SELECT COUNT(*) AS n FROM workflow_results WHERE workflow_id=?").bind(workflowId).first<{ n: number }>())?.n).toBe(1);
    expect(await (await call(`/api/results/${workflowId}`)).json()).toMatchObject(body);
    expect(await (await call(`/api/workflows/${workflowId}`)).json()).toMatchObject({ status: "review" });
    const completion = await call(`/api/workflows/${workflowId}/complete`, "POST", { reason: "Reviewed submitted output" }, "synthetic-test-token", "manual-review-key");
    expect(completion.status).toBe(200);
    expect((await call(`/api/workflows/${workflowId}/complete`, "POST", { reason: "Reviewed submitted output" }, "synthetic-test-token", "manual-review-key")).status).toBe(200);
  });

  it("retries three temporary result persistence failures from the durable job", async () => {
    const { workflowId, assignmentId } = await prepared();
    await call(`/api/assignments/${assignmentId}/accept`, "POST");
    await bindings.DB.prepare("CREATE TRIGGER synthetic_result_failure BEFORE INSERT ON workflow_results BEGIN SELECT RAISE(ABORT,'database is locked'); END").run();
    try {
      expect((await call(`/api/runtime/assignments/${assignmentId}/execute`, "POST")).status).toBe(200);
      const pending = await bindings.DB.prepare("SELECT status,retry_count FROM research_executions WHERE assignment_id=?").bind(assignmentId).first<{ status: string; retry_count: number }>();
      expect(pending).toEqual({ status: "running", retry_count: 1 });
      for (let i = 0; i < 2; i++) {
        await bindings.DB.prepare("UPDATE research_executions SET expires_at='2000-01-01T00:00:00.000Z',next_retry_at='2000-01-01T00:00:00.000Z' WHERE assignment_id=?").bind(assignmentId).run();
        await recoverResearchExecutions(bindings.DB);
      }
      expect(await bindings.DB.prepare("SELECT status,retry_count FROM research_executions WHERE assignment_id=?").bind(assignmentId).first()).toEqual({ status: "running", retry_count: 3 });
    } finally { await bindings.DB.prepare("DROP TRIGGER synthetic_result_failure").run(); }
    await bindings.DB.prepare("UPDATE research_executions SET expires_at='2000-01-01T00:00:00.000Z',next_retry_at='2000-01-01T00:00:00.000Z' WHERE assignment_id=?").bind(assignmentId).run();
    await recoverResearchExecutions(bindings.DB);
    expect((await call(`/api/results/${workflowId}`)).status).toBe(200);
  });

  it("fails immediately on a permanent result error", async () => {
    const { workflowId, assignmentId } = await prepared();
    await call(`/api/assignments/${assignmentId}/accept`, "POST");
    await bindings.DB.prepare("CREATE TRIGGER synthetic_result_failure BEFORE INSERT ON workflow_results BEGIN SELECT RAISE(ABORT,'permanent validation failure'); END").run();
    try {
      await call(`/api/runtime/assignments/${assignmentId}/execute`, "POST");
      expect(await bindings.DB.prepare("SELECT status,retry_count FROM research_executions WHERE assignment_id=?").bind(assignmentId).first()).toEqual({ status: "failed", retry_count: 1 });
      expect(await (await call(`/api/workflows/${workflowId}`)).json()).toMatchObject({ status: "failed" });
      expect((await call(`/api/results/${workflowId}`)).status).toBe(404);
    } finally { await bindings.DB.prepare("DROP TRIGGER synthetic_result_failure").run(); }
  });

  it("records failure and an alert after five failed persistence attempts", async () => {
    const { workflowId, assignmentId } = await prepared();
    await call(`/api/assignments/${assignmentId}/accept`, "POST");
    await bindings.DB.prepare("CREATE TRIGGER synthetic_result_failure BEFORE INSERT ON workflow_results BEGIN SELECT RAISE(ABORT,'database is locked'); END").run();
    try {
      await call(`/api/runtime/assignments/${assignmentId}/execute`, "POST");
      for (let i = 0; i < 4; i++) {
        await bindings.DB.prepare("UPDATE research_executions SET expires_at='2000-01-01T00:00:00.000Z',next_retry_at='2000-01-01T00:00:00.000Z' WHERE assignment_id=?").bind(assignmentId).run();
        await recoverResearchExecutions(bindings.DB);
      }
      expect(await bindings.DB.prepare("SELECT status,retry_count FROM research_executions WHERE assignment_id=?").bind(assignmentId).first()).toEqual({ status: "failed", retry_count: 5 });
      expect(await (await call(`/api/workflows/${workflowId}`)).json()).toMatchObject({ status: "failed" });
      expect(await bindings.DB.prepare("SELECT id FROM security_alerts WHERE category='research_runtime' AND notes LIKE '%RUNTIME_005%'").first()).not.toBeNull();
    } finally { await bindings.DB.prepare("DROP TRIGGER synthetic_result_failure").run(); }
  });
});
