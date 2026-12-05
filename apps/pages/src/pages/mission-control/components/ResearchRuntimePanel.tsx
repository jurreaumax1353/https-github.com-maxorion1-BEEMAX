import { useCallback, useRef, useState } from "react";
import { completeResearch, getResearchRuntime, startResearchDemonstration } from "../../../api/workflows";
import { AsyncState } from "../../../components/AsyncState";
import { useApi } from "../../../hooks/useApi";
import type { Workflow } from "../../../../../../runtime/workflow-engine/types";

export function ResearchRuntimePanel({ workflow, reloadWorkflow }: { workflow: Workflow; reloadWorkflow: () => void }) {
  const load = useCallback((signal: AbortSignal) => getResearchRuntime(workflow.workflowId, signal), [workflow.workflowId]);
  const runtime = useApi(load, 10000);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [review, setReview] = useState("");
  const reviewKey = useRef(crypto.randomUUID());
  const data = runtime.data;
  const active = data?.assignments.find((item) => ["assigned", "accepted", "running"].includes(item.status));
  async function start() {
    if (!data) return;
    setBusy(true); setError("");
    try {
      await startResearchDemonstration(workflow.workflowId);
      runtime.reload(); reloadWorkflow();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Runtime request failed"); runtime.reload(); reloadWorkflow(); }
    finally { setBusy(false); }
  }
  async function complete() {
    if (!review.trim()) return;
    setBusy(true); setError("");
    try { await completeResearch(workflow.workflowId, reviewKey.current, review.trim()); runtime.reload(); reloadWorkflow(); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Review failed"); }
    finally { setBusy(false); }
  }
  return <section className="panel"><h2>Research runtime</h2>
    {data?.executionMode === "demonstration" && <p>The executor produces a demonstration result. It does not research the request.</p>}
    {data?.executionMode === "research" && <p>Source-based output requires Governor review before completion.</p>}
    <AsyncState {...runtime} retry={runtime.reload} />
    {data && <>
      <p>Capability: {data.resolution?.capability ?? "Not resolved"} · ICV: {data.resolution?.icv_id ?? "Not assigned"}</p>
      {data.startup && <p>Startup: {data.startup.status} · {data.startup.stage}{data.startup.failure_code ? ` · ${data.startup.failure_code}` : ""}</p>}
      {data.assignments.length === 0 ? <p>No assignment yet.</p> : data.assignments.map((item) => <p key={item.assignmentId}>Assignment {item.assignmentId} · {item.icvId} · {item.status}{item.nextRetryAt ? ` · retry scheduled after ${item.nextRetryAt}` : ""}{item.failureReason ? ` · ${item.failureReason}` : ""}</p>)}
      {workflow.status === "queued" && (data.executionEnabled
        ? <button disabled={busy || active?.status === "running"} onClick={() => void start()}>{data.executionMode === "demonstration" ? "Run demonstration" : "Run research"}</button>
        : <p>Research execution is not enabled in this environment.</p>)}
      {data.result && <div><h3>Result available</h3><p>{data.result.summary}</p><pre>{JSON.stringify(data.result.payload, null, 2)}</pre></div>}
      {workflow.status === "review" && data.result && <div><label>Review note <input maxLength={500} value={review} onChange={(event) => { setReview(event.target.value); reviewKey.current = crypto.randomUUID(); }} /></label>{" "}
        <button disabled={busy || !review.trim()} onClick={() => void complete()}>Complete reviewed workflow</button></div>}
      <h3>Runtime events</h3>
      {data.events.length === 0 ? <p>No runtime events recorded.</p> : <ol>{data.events.map((event) => <li key={event.id}>{event.created_at} · {event.event_type} · {event.severity} · {event.actor} · {event.correlation_id}</li>)}</ol>}
    </>}
    {error && <p role="alert">{error}</p>}
  </section>;
}
