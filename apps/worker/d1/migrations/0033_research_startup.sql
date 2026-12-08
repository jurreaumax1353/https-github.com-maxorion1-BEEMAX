ALTER TABLE research_orchestration_jobs ADD COLUMN execution_mode TEXT NOT NULL DEFAULT 'demonstration' CHECK(execution_mode IN ('demonstration','research'));
CREATE TRIGGER research_orchestration_session_guard BEFORE INSERT ON research_orchestration_jobs
WHEN NEW.session_id IS NOT NULL AND NOT EXISTS (
  SELECT 1 FROM staff_sessions s WHERE s.id=NEW.session_id AND s.user_id=NEW.actor
    AND s.role='Governor' AND s.revoked_at IS NULL AND s.expires_at>CAST((julianday('now')-2440587.5)*86400000 AS INTEGER)
) BEGIN SELECT RAISE(ABORT,'research startup session is not active'); END;
CREATE TRIGGER research_orchestration_resolution_failed AFTER UPDATE OF status ON research_orchestration_jobs
WHEN OLD.status='running' AND NEW.status='failed' AND NEW.stage='resolve' AND NEW.failure_code IN ('ICV_001','ICV_003')
BEGIN
  INSERT INTO research_runtime_events(id,workflow_id,assignment_id,icv_id,correlation_id,actor,event_type,created_at,details)
    SELECT lower(hex(randomblob(16))),NEW.workflow_id,NULL,NULL,correlation_id,NEW.actor,'resolution_failed',NEW.updated_at,
      json_object('code',NEW.failure_code) FROM workflows WHERE workflow_id=NEW.workflow_id;
END;
