import type { ICVExecutionResult, ICVTask } from "./types.js";
import type { ICVRegistry } from "./registry.js";
import type { ICVLifecycle } from "./lifecycle.js";

export type ICVHandler = (task: ICVTask) => Promise<{ output: unknown; confidence: number }>;

export class ICVExecutionService {
  private readonly handlers = new Map<string, ICVHandler>();
  constructor(private readonly registry: ICVRegistry, private readonly lifecycle: ICVLifecycle) {}
  bind(icvId: string, handler: ICVHandler): void {
    if (!this.registry.get(icvId)) throw new Error("Cannot bind an unregistered ICV");
    this.handlers.set(icvId, handler);
  }
  async execute(icvId: string, task: ICVTask): Promise<ICVExecutionResult> {
    const icv = this.registry.get(icvId);
    if (!icv || !this.lifecycle.canExecute(icvId)) throw new Error("ICV is not deployed for execution");
    const handler = this.handlers.get(icvId);
    if (!handler) throw new Error("No trusted execution handler is registered for this ICV");
    const started = Date.now();
    try {
      const result = await handler(task);
      if (!Number.isFinite(result.confidence) || result.confidence < 0 || result.confidence > 1) throw new Error("ICV returned invalid confidence");
      return { icvId, taskId: task.id, success: true, output: result.output, durationMs: Date.now() - started, confidence: result.confidence };
    } catch {
      return { icvId, taskId: task.id, success: false, durationMs: Date.now() - started, confidence: 0 };
    }
  }
}
