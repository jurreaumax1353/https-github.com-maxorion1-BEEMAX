import type { SafetyPolicy } from "./safety.js";
import type { LearningCandidate } from "./learning-gate.js";
import { evaluatePromotion } from "./learning-gate.js";

export interface GovernanceAuditEvent {
  id: string;
  actorId: string;
  action: string;
  resourceId: string;
  outcome: string;
  createdAt: string;
}

export class GovernanceApprovalService {
  constructor(private readonly db: D1Database) {}
  async record(event: GovernanceAuditEvent): Promise<void> {
    await this.db.prepare("INSERT INTO governance_audit_events (id, actor_id, action, resource_id, outcome, created_at) VALUES (?, ?, ?, ?, ?, ?)")
      .bind(event.id, event.actorId, event.action, event.resourceId, event.outcome, event.createdAt).run();
  }
  async authorizePromotion(input: { actorId: string; resourceId: string; candidate: LearningCandidate; policy: SafetyPolicy }): Promise<boolean> {
    const decision = evaluatePromotion(input.candidate, input.policy);
    await this.record({ id: crypto.randomUUID(), actorId: input.actorId, action: "memory.promotion.validate",
      resourceId: input.resourceId, outcome: decision.allowed ? "allowed" : decision.reasons.join(","), createdAt: new Date().toISOString() });
    return decision.allowed;
  }
}
