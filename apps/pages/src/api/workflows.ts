import { api, isRetryableApiError } from "./client";
import type { Workflow } from "../../../../runtime/workflow-engine/types";
import type { PagedWorkflowHistory, WorkflowHistoryRecord } from "../../../../services/workflow-history/workflow-history.types";
export type { Workflow, PagedWorkflowHistory, WorkflowHistoryRecord };
export interface WorkflowDetail { workflow: Workflow; transitions: WorkflowHistoryRecord[]; hasMore: boolean }
export interface WorkflowPage { items: Workflow[]; hasMore: boolean; nextCursor: string | null }
export const getWorkflows = (cursor: string | null, signal?: AbortSignal) => {
  const params = new URLSearchParams();
  if (cursor) params.set("cursor", cursor);
  return api<WorkflowPage>(`/api/workflows${cursor ? `?${params}` : ""}`, { signal });
};
export const getWorkflowDetail = (id: string, signal?: AbortSignal) => api<WorkflowDetail>(`/api/workflows/history/${encodeURIComponent(id)}`, { signal });
export const getWorkflowHistory = (page: number, pageSize: number, signal?: AbortSignal, filters: { status?: string; module?: string } = {}) => {
  const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize) });
  if (filters.status) params.set("status", filters.status);
  if (filters.module) params.set("module", filters.module);
  return api<PagedWorkflowHistory>(`/api/workflows/history?${params}`, { signal });
};
export const createWorkflow = (name: string) => api<Workflow>("/api/workflows/create", { method: "POST", body: JSON.stringify({ name, module: "max-sport", workflow: "report-generation" }) });
export const createResearchWorkflow = (name: string, requestId: string) => api<Workflow>("/api/workflows", { method: "POST", headers: { "Idempotency-Key": requestId }, body: JSON.stringify({ name, module: "max-sport", type: "research" }) });
export const workflowAction = (id: string, action: "queue" | "requeue" | "cancel" | "archive", reason?: string) => api<{ success: boolean; workflowId: string; status: string }>(`/api/workflows/${action}/${encodeURIComponent(id)}`, { method: "POST", ...(action === "requeue" ? { body: JSON.stringify({ reason }) } : {}) });
export interface ResearchRuntimeDetail {
  executionEnabled: boolean;
  resolution: { capability: string; icv_id: string; resolved_at: string } | null;
  assignments: Array<{ assignmentId: string; workflowId: string; icvId: string; status: string; assignedAt: string; retryCount?: number; failureReason?: string; nextRetryAt?: string }>;
  result: { resultId: string; summary: string; payload: Record<string, unknown>; createdAt: string } | null;
  events: Array<{ id: string; event_type: string; severity: string; message: string; actor: string; created_at: string; correlation_id: string }>;
}
export const getResearchRuntime = (id: string, signal?: AbortSignal) => api<ResearchRuntimeDetail>(`/api/runtime/workflows/${encodeURIComponent(id)}`, { signal });
const runtimePost = <T>(path: string, key: string, body?: unknown) => api<T>(path, { method: "POST", headers: { "Idempotency-Key": key }, ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
async function retryRuntimePost<T>(path: string, key: string, body?: unknown): Promise<T> {
  for (let attempt = 0; ; attempt++) {
    try { return await runtimePost<T>(path, key, body); }
    catch (cause) {
      if (attempt >= 2 || !isRetryableApiError(cause)) throw cause;
      await new Promise((resolve) => setTimeout(resolve, [5000, 15000][attempt]));
    }
  }
}
export const resolveResearch = (id: string, key: string) => retryRuntimePost<{ selectedIcv: string }>(`/api/runtime/workflows/${encodeURIComponent(id)}/resolve`, key);
export const assignResearch = (id: string, key: string) => retryRuntimePost<{ assignmentId: string; status: string }>("/api/assignments", key, { workflowId: id, icvId: "research-icv" });
export const acceptResearch = (id: string, key: string) => runtimePost<{ assignmentId: string; status: string }>(`/api/assignments/${encodeURIComponent(id)}/accept`, key);
export const executeResearch = (id: string, key: string) => runtimePost<{ assignmentId: string; status: string }>(`/api/runtime/assignments/${encodeURIComponent(id)}/execute`, key);
export const completeResearch = (id: string, key: string, reason: string) => runtimePost<{ status: string }>(`/api/runtime/workflows/${encodeURIComponent(id)}/complete`, key, { reason });
export async function ensureResearchIcv(): Promise<void> {
  let record: { status: string };
  try { record = await api<{ status: string }>("/api/registry/icvs/research-icv"); }
  catch (cause) {
    if ((cause as { status?: number }).status !== 404) throw cause;
    try { record = await api<{ status: string }>("/api/registry/icvs", { method: "POST", body: JSON.stringify({ id: "research-icv", name: "Research ICV", role: "research", domain: "global", supervisor: "bemax", permissions: ["read"] }) }); }
    catch { record = await api<{ status: string }>("/api/registry/icvs/research-icv"); }
  }
  if (record.status === "inactive") {
    try { record = await api<{ status: string }>("/api/registry/icvs/research-icv/activate", { method: "POST" }); }
    catch { record = await api<{ status: string }>("/api/registry/icvs/research-icv"); }
  }
  if (record.status !== "active") throw new Error(`Research ICV is ${record.status}; review its registry state before activating it.`);
}
export async function startResearchDemonstration(workflowId: string): Promise<void> {
  const state = await getResearchRuntime(workflowId);
  if (!state.executionEnabled) throw new Error("Research execution is not enabled in this environment.");
  if (state.result) return;
  await ensureResearchIcv();
  const key = (suffix: string) => `runtime-${workflowId}-${suffix}`;
  if (!state.resolution) await resolveResearch(workflowId, key("resolve"));
  const active = state.assignments.find((item) => ["assigned", "accepted", "running"].includes(item.status));
  const assignment = active ?? await assignResearch(workflowId, key(`assignment-${state.assignments.length}`));
  if (assignment.status === "assigned") await acceptResearch(assignment.assignmentId, key(`accept-${assignment.assignmentId}`));
  if (assignment.status === "assigned" || assignment.status === "accepted") await executeResearch(assignment.assignmentId, key(`execute-${assignment.assignmentId}`));
}
