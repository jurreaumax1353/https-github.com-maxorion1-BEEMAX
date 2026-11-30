import type { ApprovalState, StoredToolExecutionRequest, ToolExecutionRequest } from "./types.js";

interface ApprovalRow {
  id: string;
  tool_id: string;
  user_id: string;
  input_json: string;
  requires_approval: number;
  status: ApprovalState;
  approved_by: string | null;
}

/** Durable D1-backed approval store. Decisions are immutable once recorded. */
export class ApprovalService {
  constructor(private readonly db: D1Database) {}

  async create(request: ToolExecutionRequest): Promise<StoredToolExecutionRequest> {
    if (!request.userId.trim() || !request.toolId.trim()) throw new Error("Tool and user IDs are required");
    const id = request.id.trim() || crypto.randomUUID();
    if (id.length > 120) throw new Error("Invalid tool execution request ID");
    const state: ApprovalState = request.requiresApproval ? "pending" : "approved";
    await this.db.prepare(
      "INSERT INTO bemax_tool_approvals (id, tool_id, user_id, input_json, requires_approval, status, approved_by, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
    ).bind(id, request.toolId, request.userId, JSON.stringify(request.input), request.requiresApproval ? 1 : 0,
      state, request.requiresApproval ? null : request.userId, new Date().toISOString(), new Date().toISOString()).run();
    return { ...request, id, approvalState: state, approvedBy: request.requiresApproval ? undefined : request.userId };
  }

  async get(id: string, userId?: string): Promise<StoredToolExecutionRequest | null> {
    const query = userId
      ? this.db.prepare("SELECT id, tool_id, user_id, input_json, requires_approval, status, approved_by FROM bemax_tool_approvals WHERE id = ? AND user_id = ?")
        .bind(id, userId)
      : this.db.prepare("SELECT id, tool_id, user_id, input_json, requires_approval, status, approved_by FROM bemax_tool_approvals WHERE id = ?").bind(id);
    const row = await query.first<ApprovalRow>();
    if (!row) return null;
    return { id: row.id, toolId: row.tool_id, userId: row.user_id, input: JSON.parse(row.input_json),
      requiresApproval: row.requires_approval === 1, approvalState: row.status, approvedBy: row.approved_by ?? undefined };
  }

  async approve(id: string, reviewerId: string): Promise<boolean> {
    if (!reviewerId.trim()) throw new Error("Reviewer identity is required");
    const result = await this.db.prepare(
      "UPDATE bemax_tool_approvals SET status = 'approved', approved_by = ?, updated_at = ? WHERE id = ? AND status = 'pending'",
    ).bind(reviewerId, new Date().toISOString(), id).run();
    return result.meta.changes === 1;
  }

  async reject(id: string, reviewerId: string): Promise<boolean> {
    if (!reviewerId.trim()) throw new Error("Reviewer identity is required");
    const result = await this.db.prepare(
      "UPDATE bemax_tool_approvals SET status = 'rejected', approved_by = ?, updated_at = ? WHERE id = ? AND status = 'pending'",
    ).bind(reviewerId, new Date().toISOString(), id).run();
    return result.meta.changes === 1;
  }

  async isApproved(requestId: string): Promise<boolean> {
    const row = await this.db.prepare("SELECT status FROM bemax_tool_approvals WHERE id = ?")
      .bind(requestId).first<{ status: ApprovalState }>();
    return row?.status === "approved";
  }
}
