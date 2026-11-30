import type { MeshTransferResult } from "./packets.js";
export class MeshMetrics {
  private readonly results: MeshTransferResult[] = [];
  record(result: MeshTransferResult): void { this.results.push(result); if (this.results.length > 2_000) this.results.shift(); }
  snapshot() { return { transfers: this.results.length, successRate: this.results.length ? this.results.filter((r) => r.success).length / this.results.length : 0,
    meanUtility: this.results.length ? this.results.reduce((sum, r) => sum + r.utilityScore, 0) / this.results.length : 0 }; }
}
