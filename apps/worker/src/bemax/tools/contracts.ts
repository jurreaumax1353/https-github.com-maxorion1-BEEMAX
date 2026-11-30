export interface BemaxTool {
  id: string;
  name: string;
  execute(input: unknown): Promise<unknown>;
}

export interface ToolExecutionContext {
  actorId: string;
  operationId: string;
}

export interface ContextualBemaxTool extends BemaxTool {
  execute(input: unknown, context?: ToolExecutionContext): Promise<unknown>;
}
