import type { GovernanceAuditEvent } from "./approvals.js";
export class GovernanceAuditRepository {
  constructor(private readonly db: D1Database) {}
  async append(event: GovernanceAuditEvent): Promise<void> {
    await this.db.prepare("INSERT INTO governance_audit_events (id, actor_id, action, resource_id, outcome, created_at) VALUES (?, ?, ?, ?, ?, ?)")
      .bind(event.id, event.actorId, event.action, event.resourceId, event.outcome, event.createdAt).run();
  }
  async list(resourceId: string, limit = 100): Promise<GovernanceAuditEvent[]> {
    const bounded = Math.max(1, Math.min(Math.floor(limit), 500));
    const result = await this.db.prepare("SELECT id, actor_id AS actorId, action, resource_id AS resourceId, outcome, created_at AS createdAt FROM governance_audit_events WHERE resource_id = ? ORDER BY created_at DESC LIMIT ?")
      .bind(resourceId, bounded).all<GovernanceAuditEvent>();
    return result.results ?? [];
  }
}
