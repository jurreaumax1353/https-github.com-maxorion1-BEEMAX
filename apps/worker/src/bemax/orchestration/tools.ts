export interface ToolContext { actorId: string; operationId: string }
export interface ToolDefinition { name: string; description: string; execute: (input: Record<string, unknown>, context: ToolContext) => Promise<unknown> }

/** Explicit allowlist for application-owned tools; model output never invokes tools implicitly. */
export class ToolRegistry {
  private readonly tools = new Map<string, ToolDefinition>();

  register(tool: ToolDefinition): void {
    if (!/^[a-z][a-z0-9._-]{0,63}$/.test(tool.name)) throw new Error("Invalid tool name");
    if (this.tools.has(tool.name)) throw new Error(`Tool already registered: ${tool.name}`);
    this.tools.set(tool.name, tool);
  }

  list(): Array<Pick<ToolDefinition, "name" | "description">> {
    return [...this.tools.values()].map(({ name, description }) => ({ name, description }));
  }

  async invoke(name: string, input: Record<string, unknown>, context: ToolContext): Promise<unknown> {
    const tool = this.tools.get(name);
    if (!tool) throw new Error(`Tool is not registered: ${name}`);
    if (!context.actorId || !context.operationId) throw new Error("Actor and operation identities are required");
    return tool.execute(input, context);
  }
}
