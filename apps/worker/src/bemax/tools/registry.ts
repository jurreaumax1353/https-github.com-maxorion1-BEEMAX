import type { BemaxTool } from "./contracts.js";

/** Explicit tool allowlist. Execution is always dispatched by application code. */
export class BemaxToolRegistry {
  private readonly tools = new Map<string, BemaxTool>();

  register(tool: BemaxTool): void {
    if (!/^[a-z][a-z0-9._-]{0,63}$/.test(tool.id) || !tool.name.trim() || !tool.description.trim()) throw new Error("Invalid BEMAX tool contract");
    if (this.tools.has(tool.id)) throw new Error(`Tool already registered: ${tool.id}`);
    this.tools.set(tool.id, tool);
  }

  get(id: string): BemaxTool | undefined { return this.tools.get(id); }
  list(): BemaxTool[] { return [...this.tools.values()]; }
}

export { BemaxToolRegistry as ToolRegistry };
