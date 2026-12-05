import { applyD1Migrations, createExecutionContext, env, waitOnExecutionContext } from "cloudflare:test";
import type { D1Migration } from "@cloudflare/vitest-plugin";
import { expect, it } from "vitest";
import worker from "../../apps/worker/src/index";
import type { Env } from "../../apps/worker/src/types";

it("completes 100 consecutive supervised research demonstrations without intervention", async () => {
  const bindings = env as unknown as Env & { TEST_MIGRATIONS: D1Migration[] };
  await applyD1Migrations(bindings.DB, bindings.TEST_MIGRATIONS);
  const now = new Date().toISOString();
  await bindings.DB.prepare(`INSERT INTO icv_registry(id,name,role,domain,status,supervisor,updated_by,created_at,updated_at)
    VALUES('research-icv','Research ICV','research','global','inactive','governor','governor',?,?)`).bind(now,now).run();
  await bindings.DB.prepare("UPDATE icv_registry SET status='active' WHERE id='research-icv'").run();
  const runtime = { ...bindings, ENV:"test", ENVIRONMENT:"test", RESEARCH_EXECUTION_MODE:"demonstration" };
  const ids = new Set<string>();
  const started = Date.now();
  for (let index = 1; index <= 100; index++) {
    const context = createExecutionContext();
    const response = await worker.fetch(new Request("https://portal.test/api/workflows", {
      method:"POST",
      headers:{ Authorization:"Bearer synthetic-test-token", "Content-Type":"application/json", "Idempotency-Key":crypto.randomUUID() },
      body:JSON.stringify({ name:`Research synthetic sequential workflow ${index}`, module:"max-sport", type:"research", autoExecute:true }),
    }), runtime, context);
    await waitOnExecutionContext(context);
    expect(response.status, `workflow ${index} create: ${await response.clone().text()}`).toBe(201);
    const created = await response.json() as { workflowId:string; executionMode:string };
    expect(created.executionMode).toBe("demonstration");
    expect(ids.has(created.workflowId), `workflow ${index} reused an ID`).toBe(false);
    ids.add(created.workflowId);
    const stored = await bindings.DB.prepare(`SELECT w.status,
      (SELECT count(*) FROM icv_assignments a WHERE a.workflow_id=w.workflow_id AND a.icv_id='research-icv' AND a.status='completed') AS assignments,
      (SELECT count(*) FROM workflow_results r WHERE r.workflow_id=w.workflow_id AND r.origin='demonstration') AS results,
      (SELECT count(*) FROM workflow_history h WHERE h.workflow_id=w.workflow_id AND h.new_status='completed') AS completions
      FROM workflows w WHERE w.workflow_id=?`).bind(created.workflowId).first();
    expect(stored, `workflow ${index} persisted state`).toEqual({status:"completed",assignments:1,results:1,completions:1});
    const events = await bindings.DB.prepare("SELECT event_type FROM research_runtime_events WHERE workflow_id=? ORDER BY rowid")
      .bind(created.workflowId).all<{event_type:string}>();
    expect(events.results.map((event) => event.event_type), `workflow ${index} events`).toEqual(expect.arrayContaining([
      "workflow_created", "capability_resolved", "assignment_created", "assignment_accepted", "execution_started", "result_stored", "workflow_completed",
    ]));
  }
  console.info(`Completed ${ids.size} consecutive synthetic demonstrations in ${Date.now()-started} ms.`);
}, 90000);
