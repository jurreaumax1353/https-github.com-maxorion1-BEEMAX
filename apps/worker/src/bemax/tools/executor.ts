import type { BemaxToolRegistry } from "./registry.js";
import type { ApprovalService } from "./approval-service.js";
import type { StoredToolExecutionRequest, ToolExecutionResult } from "./types.js";

/** Executes a persisted request only after its owner and approval state have been checked. */
export class ToolExecutor {
  constructor(private readonly registry: BemaxToolRegistry, private readonly approvals: ApprovalService) {}

  async execute(request: StoredToolExecutionRequest, actorId: string): Promise<ToolExecutionResult> {
    if (!actorId.trim() || request.userId !== actorId) throw new Error("Tool request does not belong to this actor");
    const tool = this.registry.get(request.toolId);
    if (!tool) throw new Error("Tool not found");
    if (request.requiresApproval && !await this.approvals.isApproved(request.id)) {
      return { success: false, output: null, approvalState: request.approvalState === "rejected" ? "rejected" : "pending" };
    }
    const output = await tool.execute(request.input, { actorId, operationId: request.id });
    return { success: true, output, approvalState: "approved" };
  }
}

/** Backward-compatible executor for direct allowlisted calls; prefer ToolExecutor for approvals. */
export class BemaxToolExecutor {
  constructor(private readonly registry: BemaxToolRegistry) {}

  async execute(toolId: string, input: unknown, context: { actorId: string; operationId: string }): Promise<unknown> {
    if (!context.actorId.trim() || !context.operationId.trim()) throw new Error("Actor and operation identities are required");
    const tool = this.registry.get(toolId);
    if (!tool) throw new Error(`Tool is not registered: ${toolId}`);
    return tool.execute(input, context);
  }
}
