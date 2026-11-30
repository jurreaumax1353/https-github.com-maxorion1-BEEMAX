import type { ApprovalState, StoredToolExecutionRequest, ToolExecutionRequest } from "./types.js";

export interface ToolApproval extends ToolExecutionRequest {
  approvalState: ApprovalState;
  approvedBy?: string;
  createdAt: string;
  updatedAt: string;
}

/** Persistence boundary for approval decisions; implementations must make decisions durable and immutable. */
export interface ApprovalRepository {
  create(approval: ToolApproval): Promise<void>;
  get(id: string): Promise<ToolApproval | null>;
  approve(id: string, reviewerId: string): Promise<void>;
  reject(id: string, reviewerId: string): Promise<void>;
}

interface ApprovalRow {
  id: string;
  tool_id: string;
  user_id: string;
  input_json: string;
  requires_approval: number;
  status: ApprovalState;
  approved_by: string | null;
  created_at: string;
  updated_at: string;
}

/** D1 repository backed by the existing bemax_tool_approvals migration table. */
export class D1ApprovalRepository implements ApprovalRepository {
  constructor(private readonly db: D1Database) {}

  async create(approval: ToolApproval): Promise<void> {
    await this.db.prepare(
      "INSERT INTO bemax_tool_approvals (id, tool_id, user_id, input_json, requires_approval, status, approved_by, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
    ).bind(approval.id, approval.toolId, approval.userId, JSON.stringify(approval.input), approval.requiresApproval ? 1 : 0,
      approval.approvalState, approval.approvedBy ?? null, approval.createdAt, approval.updatedAt).run();
  }

  async get(id: string): Promise<ToolApproval | null> {
    const row = await this.db.prepare(
      "SELECT id, tool_id, user_id, input_json, requires_approval, status, approved_by, created_at, updated_at FROM bemax_tool_approvals WHERE id = ?",
    ).bind(id).first<ApprovalRow>();
    return row ? this.toApproval(row) : null;
  }

  async approve(id: string, reviewerId: string): Promise<void> {
    await this.decide(id, reviewerId, "approved");
  }

  async reject(id: string, reviewerId: string): Promise<void> {
    await this.decide(id, reviewerId, "rejected");
  }

  private async decide(id: string, reviewerId: string, state: "approved" | "rejected"): Promise<void> {
    if (!reviewerId.trim()) throw new Error("Reviewer identity is required");
    const result = await this.db.prepare(
      "UPDATE bemax_tool_approvals SET status = ?, approved_by = ?, updated_at = ? WHERE id = ? AND status = 'pending'",
    ).bind(state, reviewerId, new Date().toISOString(), id).run();
    if (result.meta.changes === 1) return;
    const current = await this.get(id);
    if (current?.approvalState === state) return;
    if (!current) throw new Error("Tool approval not found");
    throw new Error(`Tool approval is already ${current.approvalState}`);
  }

  private toApproval(row: ApprovalRow): ToolApproval {
    const stored: StoredToolExecutionRequest = {
      id: row.id,
      toolId: row.tool_id,
      userId: row.user_id,
      input: JSON.parse(row.input_json) as unknown,
      requiresApproval: row.requires_approval === 1,
      approvalState: row.status,
      approvedBy: row.approved_by ?? undefined,
    };
    return { ...stored, createdAt: row.created_at, updatedAt: row.updated_at };
  }
}
