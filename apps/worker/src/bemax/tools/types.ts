export type ApprovalState = "pending" | "approved" | "rejected";

export interface ToolExecutionRequest {
  id: string;
  toolId: string;
  userId: string;
  input: unknown;
  requiresApproval: boolean;
}

export interface ToolExecutionResult {
  success: boolean;
  output: unknown;
  approvalState: ApprovalState;
}

export interface StoredToolExecutionRequest extends ToolExecutionRequest {
  approvalState: ApprovalState;
  approvedBy?: string;
}
