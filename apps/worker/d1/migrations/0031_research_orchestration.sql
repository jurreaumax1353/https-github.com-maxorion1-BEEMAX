DROP TRIGGER runtime_event_metadata_create;
CREATE TRIGGER runtime_event_metadata_create AFTER INSERT ON research_runtime_events BEGIN
  INSERT INTO runtime_event_metadata(event_id,severity,message)
    VALUES(NEW.id,CASE WHEN NEW.event_type IN ('execution_failed','workflow_failed','orchestration_failed') THEN 'error' WHEN NEW.event_type IN ('resolution_failed','assignment_rejected','retry_scheduled','orchestration_retry') THEN 'warning' ELSE 'info' END,replace(NEW.event_type,'_',' '));
END;
CREATE TABLE research_orchestration_jobs (
  id TEXT PRIMARY KEY,
  workflow_id TEXT NOT NULL REFERENCES workflows(workflow_id),
  actor TEXT NOT NULL,
  session_id TEXT REFERENCES staff_sessions(id),
  request_key TEXT NOT NULL,
  status TEXT NOT NULL CHECK(status IN ('pending','running','started','completed','failed')),
  stage TEXT NOT NULL CHECK(stage IN ('resolve','assign','accept','execute')),
  retry_count INTEGER NOT NULL DEFAULT 0 CHECK(retry_count>=0),
  next_attempt_at TEXT NOT NULL,
  lease_until TEXT,
  lease_token TEXT,
  failure_code TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  UNIQUE(actor,request_key)
);
CREATE UNIQUE INDEX idx_research_orchestration_active ON research_orchestration_jobs(workflow_id) WHERE status IN ('pending','running','started');
CREATE INDEX idx_research_orchestration_due ON research_orchestration_jobs(status,next_attempt_at,lease_until);
CREATE TRIGGER research_orchestration_guard BEFORE INSERT ON research_orchestration_jobs
WHEN NEW.status!='pending' OR NEW.stage!='resolve' OR NOT EXISTS (SELECT 1 FROM workflows WHERE workflow_id=NEW.workflow_id
  AND status='queued' AND json_extract(payload,'$.type')='research')
BEGIN SELECT RAISE(ABORT,'research workflow is not queued'); END;
CREATE TRIGGER research_orchestration_requested AFTER INSERT ON research_orchestration_jobs BEGIN
  INSERT INTO research_runtime_events(id,workflow_id,assignment_id,icv_id,correlation_id,actor,event_type,created_at,details)
    SELECT lower(hex(randomblob(16))),NEW.workflow_id,NULL,NULL,correlation_id,NEW.actor,'orchestration_requested',NEW.created_at,'{}' FROM workflows WHERE workflow_id=NEW.workflow_id;
END;
CREATE TRIGGER research_orchestration_result AFTER INSERT ON workflow_results BEGIN
  UPDATE research_orchestration_jobs SET status='completed',updated_at=NEW.created_at WHERE workflow_id=NEW.workflow_id AND status IN ('pending','running','started');
END;
CREATE TRIGGER research_orchestration_execution_failed AFTER UPDATE OF status ON research_executions
WHEN OLD.status='running' AND NEW.status='failed' BEGIN
  UPDATE research_orchestration_jobs SET status='failed',failure_code=NEW.failure_reason,updated_at=NEW.finished_at WHERE workflow_id=NEW.workflow_id AND status IN ('pending','running','started');
END;
CREATE TRIGGER research_orchestration_retry AFTER UPDATE OF status ON research_orchestration_jobs
WHEN OLD.status='running' AND NEW.status='pending' BEGIN
  INSERT INTO research_runtime_events(id,workflow_id,assignment_id,icv_id,correlation_id,actor,event_type,created_at,details)
    SELECT lower(hex(randomblob(16))),NEW.workflow_id,NULL,NULL,correlation_id,NEW.actor,'orchestration_retry',NEW.updated_at,
      json_object('stage',NEW.stage,'retryCount',NEW.retry_count,'nextAttemptAt',NEW.next_attempt_at) FROM workflows WHERE workflow_id=NEW.workflow_id;
END;
CREATE TRIGGER research_orchestration_failed AFTER UPDATE OF status ON research_orchestration_jobs
WHEN OLD.status IN ('pending','running') AND NEW.status='failed' BEGIN
  INSERT INTO research_runtime_events(id,workflow_id,assignment_id,icv_id,correlation_id,actor,event_type,created_at,details)
    SELECT lower(hex(randomblob(16))),NEW.workflow_id,NULL,NULL,correlation_id,NEW.actor,'orchestration_failed',NEW.updated_at,
      json_object('stage',NEW.stage,'code',NEW.failure_code) FROM workflows WHERE workflow_id=NEW.workflow_id;
  INSERT INTO security_audit(id,event_type,actor,role,resource,details,created_at)
    VALUES(lower(hex(randomblob(16))),'orchestration_failed',NEW.actor,'Governor','research_runtime',json_object('workflowId',NEW.workflow_id,'code',NEW.failure_code),NEW.updated_at);
  INSERT INTO security_alerts(id,fingerprint,category,severity,count,event_count,threshold,status,notes,first_seen,last_seen,cooldown_until,created_at)
    SELECT lower(hex(randomblob(16))),'research-orchestration:'||NEW.id,'research_runtime','warning',1,1,1,'open',NEW.failure_code,
      NEW.updated_at,NEW.updated_at,NEW.updated_at,NEW.updated_at WHERE NEW.failure_code='RUNTIME_005';
END;
