-- A unique lease owner fences an execution attempt. Existing running executions
-- must drain before upgrading so old Worker code cannot fail them after fencing.
CREATE TABLE _research_lease_upgrade_guard (ok INTEGER NOT NULL CHECK(ok=1));
INSERT INTO _research_lease_upgrade_guard SELECT CASE WHEN (SELECT COUNT(*) FROM research_executions WHERE status='running')=0 THEN 1 ELSE 0 END;
DROP TABLE _research_lease_upgrade_guard;
ALTER TABLE research_executions ADD COLUMN lease_owner TEXT;
ALTER TABLE research_executions ADD COLUMN lease_acquired_at TEXT;
ALTER TABLE research_executions ADD COLUMN lease_expires_at TEXT;
ALTER TABLE research_executions ADD COLUMN execution_mode TEXT NOT NULL DEFAULT 'demonstration' CHECK(execution_mode IN ('demonstration','research'));
ALTER TABLE workflow_results ADD COLUMN lease_owner TEXT;
CREATE INDEX idx_research_execution_lease ON research_executions(status,lease_owner,lease_expires_at);
CREATE TRIGGER research_execution_owner_required BEFORE INSERT ON research_executions
WHEN NEW.lease_owner IS NULL OR length(trim(NEW.lease_owner))=0 OR NEW.lease_acquired_at IS NULL
  OR NEW.lease_expires_at IS NULL OR NEW.lease_expires_at<=strftime('%Y-%m-%dT%H:%M:%fZ','now')
BEGIN SELECT RAISE(ABORT,'research execution requires a current lease'); END;
DROP VIEW runtime_assignments;
CREATE VIEW runtime_assignments AS
  SELECT a.id AS assignment_id,a.workflow_id,a.icv_id,a.status,COALESCE(e.retry_count,0) AS retry_count,
    e.failure_reason,e.last_error,e.next_retry_at,a.reason,a.assigned_at,e.started_at,a.completed_at,
    CASE WHEN e.status='failed' THEN e.finished_at ELSE NULL END AS failed_at,
    e.lease_owner,e.lease_acquired_at,e.lease_expires_at
  FROM icv_assignments a LEFT JOIN research_executions e ON e.assignment_id=a.id;

DROP TRIGGER icv_assignment_transition_guard;
CREATE TRIGGER icv_assignment_transition_guard BEFORE UPDATE OF status ON icv_assignments
WHEN OLD.status != NEW.status AND NOT (
  (OLD.status='assigned' AND NEW.status='accepted') OR
  (OLD.status='accepted' AND NEW.status='running') OR
  (OLD.status='running' AND NEW.status IN ('completed','failed')) OR
  (OLD.status='failed' AND NEW.status='assigned') OR
  (OLD.status='running' AND NEW.status='assigned' AND EXISTS (
    SELECT 1 FROM research_executions e WHERE e.assignment_id=NEW.id AND e.status='running' AND e.lease_owner IS NULL))
) BEGIN SELECT RAISE(ABORT,'invalid ICV assignment transition'); END;

DROP TRIGGER icv_assignment_readiness_guard;
CREATE TRIGGER icv_assignment_readiness_guard BEFORE UPDATE OF status ON icv_assignments
WHEN OLD.status != NEW.status AND (
  (NEW.status IN ('assigned','accepted','running') AND NOT EXISTS (SELECT 1 FROM icv_registry WHERE id=NEW.icv_id AND status='active')
   AND NOT (OLD.status='running' AND NEW.status='assigned' AND EXISTS (
     SELECT 1 FROM research_executions e WHERE e.assignment_id=NEW.id AND e.status='running' AND e.lease_owner IS NULL))) OR
  (NEW.status='running' AND NOT EXISTS (SELECT 1 FROM workflows WHERE workflow_id=NEW.workflow_id AND status='running'))
) BEGIN SELECT RAISE(ABORT,'ICV or workflow is not ready'); END;

CREATE TRIGGER research_lease_requeue AFTER UPDATE OF lease_owner ON research_executions
WHEN NEW.status='running' AND NEW.lease_owner IS NULL AND EXISTS (
  SELECT 1 FROM icv_assignments WHERE id=NEW.assignment_id AND status='running'
) BEGIN
  UPDATE icv_assignments SET status='assigned' WHERE id=NEW.assignment_id;
  INSERT INTO research_runtime_events(id,workflow_id,assignment_id,icv_id,correlation_id,actor,event_type,created_at,details)
    SELECT lower(hex(randomblob(16))),NEW.workflow_id,NEW.assignment_id,'research-icv',correlation_id,NEW.actor,
      'lease_expired',strftime('%Y-%m-%dT%H:%M:%fZ','now'),json_object('retryCount',NEW.retry_count)
    FROM workflows WHERE workflow_id=NEW.workflow_id AND OLD.next_retry_at IS NULL
      AND COALESCE(OLD.lease_expires_at,OLD.expires_at)<=strftime('%Y-%m-%dT%H:%M:%fZ','now');
  INSERT INTO research_runtime_events(id,workflow_id,assignment_id,icv_id,correlation_id,actor,event_type,created_at,details)
    SELECT lower(hex(randomblob(16))),NEW.workflow_id,NEW.assignment_id,'research-icv',correlation_id,NEW.actor,
      'assignment_requeued',strftime('%Y-%m-%dT%H:%M:%fZ','now'),json_object('retryCount',NEW.retry_count)
    FROM workflows WHERE workflow_id=NEW.workflow_id;
END;

CREATE TRIGGER research_lease_reclaim AFTER UPDATE OF lease_owner ON research_executions
WHEN NEW.status='running' AND OLD.lease_owner IS NULL AND NEW.lease_owner IS NOT NULL BEGIN
  UPDATE icv_assignments SET status='accepted' WHERE id=NEW.assignment_id AND status='assigned';
  INSERT INTO research_runtime_events(id,workflow_id,assignment_id,icv_id,correlation_id,actor,event_type,created_at,details)
    SELECT lower(hex(randomblob(16))),NEW.workflow_id,NEW.assignment_id,'research-icv',correlation_id,NEW.actor,
      'assignment_accepted',NEW.lease_acquired_at,'{"recovered":true}' FROM workflows WHERE workflow_id=NEW.workflow_id;
  UPDATE icv_assignments SET status='running' WHERE id=NEW.assignment_id AND status='accepted';
  INSERT INTO research_runtime_events(id,workflow_id,assignment_id,icv_id,correlation_id,actor,event_type,created_at,details)
    SELECT lower(hex(randomblob(16))),NEW.workflow_id,NEW.assignment_id,'research-icv',correlation_id,NEW.actor,
      'execution_started',NEW.lease_acquired_at,'{"recovered":true}' FROM workflows WHERE workflow_id=NEW.workflow_id;
END;

CREATE TRIGGER research_demonstration_lease_guard BEFORE INSERT ON workflow_results
WHEN (NEW.origin='demonstration' OR NEW.lease_owner IS NOT NULL) AND NOT EXISTS (
  SELECT 1 FROM research_executions e WHERE e.id=NEW.execution_id AND e.status='running'
    AND NEW.lease_owner IS NOT NULL AND e.lease_owner=NEW.lease_owner
    AND e.lease_expires_at>strftime('%Y-%m-%dT%H:%M:%fZ','now')
) BEGIN SELECT RAISE(ABORT,'research execution lease is not current'); END;
