import type { ApprovalRepository, ToolApproval } from "./approval-repository.js";
import { D1ApprovalRepository } from "./approval-repository.js";
import type { ApprovalState, StoredToolExecutionRequest, ToolExecutionRequest } from "./types.js";

/** Approval service facade. Pass a D1 binding or an alternative repository implementation. */
export class ApprovalService {
  private readonly repository: ApprovalRepository;

  constructor(repository: ApprovalRepository | D1Database) {
    this.repository = typeof (repository as D1Database).prepare === "function"
      ? new D1ApprovalRepository(repository as D1Database)
      : repository as ApprovalRepository;
  }

  async create(request: ToolExecutionRequest): Promise<StoredToolExecutionRequest> {
    if (!request.userId.trim() || !request.toolId.trim()) throw new Error("Tool and user IDs are required");
    const id = request.id.trim() || crypto.randomUUID();
    if (id.length > 120) throw new Error("Invalid tool execution request ID");
    const now = new Date().toISOString();
    const approval: ToolApproval = {
      ...request,
      id,
      approvalState: request.requiresApproval ? "pending" : "approved",
      approvedBy: request.requiresApproval ? undefined : request.userId,
      createdAt: now,
      updatedAt: now,
    };
    await this.repository.create(approval);
    return approval;
  }

  get(id: string, userId?: string): Promise<ToolApproval | null> {
    if (!userId) return this.repository.get(id);
    return this.repository.get(id).then((approval) => approval?.userId === userId ? approval : null);
  }

  approve(id: string, reviewerId: string): Promise<void> { return this.repository.approve(id, reviewerId); }
  reject(id: string, reviewerId: string): Promise<void> { return this.repository.reject(id, reviewerId); }

  async isApproved(requestId: string): Promise<boolean> {
    return (await this.repository.get(requestId))?.approvalState === "approved";
  }
}

export type { ApprovalState };
