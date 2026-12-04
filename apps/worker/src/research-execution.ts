import { sha256 } from "./access.js";

export type ResearchExecution = { id: string; assignment_id: string; workflow_id: string; actor: string; request_id: string; status: string; started_at: string; retry_count: number };
type Execution = ResearchExecution;
const demoSummary = "Demonstration result: no research was performed.";
const demoPayload = JSON.stringify({ demonstration: true, findings: [], sources: [], note: "This result verifies the runtime path and is not research evidence." });

/** Attempts a bounded demonstration result. The persisted lease lets the cron recover abandoned work. */
export async function runResearchDemonstration(db: D1Database, execution: Execution): Promise<void> {
  try {
    const now = new Date().toISOString();
    const key = `demo-${execution.id}`;
    const hash = await sha256(JSON.stringify({ assignmentId: execution.assignment_id, summary: demoSummary, payload: JSON.parse(demoPayload) }));
    await db.prepare(`INSERT INTO workflow_results(result_id,workflow_id,assignment_id,execution_id,icv_id,summary,payload,created_at,request_id,actor,request_hash,origin)
      VALUES(?,?,?,?,?,?,?,?,?,?,?,'demonstration')`).bind(crypto.randomUUID(), execution.workflow_id, execution.assignment_id, execution.id, "research-icv", demoSummary, demoPayload, now, key, execution.actor, hash).run();
  } catch (cause) {
    const alreadyStored = await db.prepare("SELECT assignment_id FROM workflow_results WHERE workflow_id=?").bind(execution.workflow_id).first<{ assignment_id: string }>().catch(() => null);
    if (alreadyStored?.assignment_id === execution.assignment_id) return;
    const transient = cause instanceof Error && /SQLITE_BUSY|SQLITE_LOCKED|database is locked|timeout|temporar|network/i.test(cause.message);
    const attempts = execution.retry_count + 1;
    const now = new Date();
    if (transient && attempts < 5) {
      const delay = [5, 15, 30, 60][attempts - 1]!;
      const next = new Date(now.getTime() + delay * 1000).toISOString();
      await db.prepare("UPDATE research_executions SET retry_count=?,last_error='result persistence unavailable',next_retry_at=?,expires_at=? WHERE id=? AND status='running' AND retry_count=?")
        .bind(attempts, next, next, execution.id, execution.retry_count).run();
    } else {
      await db.prepare("UPDATE research_executions SET status='failed',retry_count=?,last_error='result persistence failed',failure_reason=?,finished_at=? WHERE id=? AND status='running' AND retry_count=?")
        .bind(attempts, transient ? "RUNTIME_005 maximum retries exceeded" : "RUNTIME_004 result persistence failed", now.toISOString(), execution.id, execution.retry_count).run();
    }
  }
}

/** Claim expired or due jobs once; the Worker cron may run later than the minimum backoff. */
export async function recoverResearchExecutions(db: D1Database): Promise<void> {
  const now = new Date();
  const lease = new Date(now.getTime() + 120_000).toISOString();
  const candidates = await db.prepare("SELECT id FROM research_executions WHERE status='running' AND expires_at<=? AND (next_retry_at IS NULL OR next_retry_at<=?) ORDER BY expires_at LIMIT 20")
    .bind(now.toISOString(), now.toISOString()).all<{ id: string }>();
  for (const item of candidates.results) {
    const claimed = await db.prepare(`UPDATE research_executions SET expires_at=?,retry_count=retry_count+CASE WHEN next_retry_at IS NULL THEN 1 ELSE 0 END,next_retry_at=NULL
      WHERE id=? AND status='running' AND expires_at<=? AND (next_retry_at IS NULL OR next_retry_at<=?)
      RETURNING id,assignment_id,workflow_id,actor,request_id,status,started_at,retry_count`)
      .bind(lease, item.id, now.toISOString(), now.toISOString()).first<Execution>();
    if (claimed && claimed.retry_count >= 5) {
      await db.prepare("UPDATE research_executions SET status='failed',last_error='execution lease expired',failure_reason='RUNTIME_005 maximum retries exceeded',finished_at=? WHERE id=? AND status='running'")
        .bind(now.toISOString(), claimed.id).run();
    } else if (claimed) await runResearchDemonstration(db, claimed);
  }
}
