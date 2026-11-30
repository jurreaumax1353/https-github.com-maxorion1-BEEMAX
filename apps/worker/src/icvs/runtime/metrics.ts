import type { ICVExecutionResult } from "./types.js";

export class ICVMetrics {
  private readonly samples: ICVExecutionResult[] = [];
  record(result: ICVExecutionResult): void {
    this.samples.push(result);
    if (this.samples.length > 2_000) this.samples.splice(0, this.samples.length - 2_000);
  }
  forICV(icvId: string) {
    const values = this.samples.filter((sample) => sample.icvId === icvId);
    return { executions: values.length, successes: values.filter((item) => item.success).length,
      effectiveness: values.length ? values.filter((item) => item.success).length / values.length : 0,
      meanDurationMs: values.length ? values.reduce((sum, item) => sum + item.durationMs, 0) / values.length : 0 };
  }
}
