import type { MeshTransferResult } from "../mesh/packets.js";

export interface EmergentPattern {
  id: string;
  sourceDomains: string[];
  sourceIcvs: string[];
  insight: string;
  confidence: number;
  novelty: number;
  utility: number;
  createdAt: string;
  quarantined: boolean;
}
export interface PatternEvaluation { patternId: string; promoted: boolean; evidenceCount: number; confidence: number }

export class PatternDiscovery {
  discoverFromTransfers(transfers: Array<{ sourceDomain: string; sourceIcv: string; targetDomain: string; targetIcv: string; result: MeshTransferResult }>): EmergentPattern[] {
    const successful = transfers.filter(({ result }) => result.success && result.utilityScore > 0);
    if (!successful.length) return [];
    const domains = [...new Set(successful.flatMap((item) => [item.sourceDomain, item.targetDomain]))].sort();
    const icvs = [...new Set(successful.flatMap((item) => [item.sourceIcv, item.targetIcv]))].sort();
    const utility = successful.reduce((sum, item) => sum + Math.max(0, Math.min(1, item.result.utilityScore)), 0) / successful.length;
    return [{ id: crypto.randomUUID(), sourceDomains: domains, sourceIcvs: icvs,
      insight: `Successful cross-domain coordination observed across ${domains.join(", ") || "unspecified domains"}.`,
      confidence: Math.min(0.95, 0.4 + successful.length * 0.05), novelty: Math.min(1, Math.max(0, (domains.length - 1) / Math.max(domains.length, 1))),
      utility, createdAt: new Date().toISOString(), quarantined: true }];
  }
}
