import type { BemaxToolRegistry } from "./registry.js";
import type { ToolExecutionContext } from "./contracts.js";

/** Application-owned execution boundary: callers must explicitly name an allowlisted tool. */
export class BemaxToolExecutor {
  constructor(private readonly registry: BemaxToolRegistry) {}

  async execute(toolId: string, input: unknown, context: ToolExecutionContext): Promise<unknown> {
    if (!context.actorId.trim() || !context.operationId.trim()) throw new Error("Actor and operation identities are required");
    const tool = this.registry.get(toolId);
    if (!tool) throw new Error(`Tool is not registered: ${toolId}`);
    return tool.execute(input, context);
  }
}
