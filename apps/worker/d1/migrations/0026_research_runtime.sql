-- Runtime v1 stores a labelled demonstration result; it does not claim that research was performed.
ALTER TABLE workflows ADD COLUMN request_id TEXT;
ALTER TABLE workflows ADD COLUMN request_hash TEXT;
CREATE UNIQUE INDEX idx_workflow_request ON workflows(created_by,request_id) WHERE request_id IS NOT NULL;
ALTER TABLE icv_assignments ADD COLUMN request_id TEXT;
ALTER TABLE icv_assignments ADD COLUMN request_hash TEXT;
ALTER TABLE icv_assignments ADD COLUMN reason TEXT;
CREATE UNIQUE INDEX idx_icv_assignment_request ON icv_assignments(assigned_by,request_id) WHERE request_id IS NOT NULL;
CREATE TABLE research_resolutions (
  workflow_id TEXT PRIMARY KEY REFERENCES workflows(workflow_id),
  capability TEXT NOT NULL CHECK(capability='research'),
  icv_id TEXT NOT NULL REFERENCES icv_registry(id),
  resolved_at TEXT NOT NULL,
  actor TEXT NOT NULL,
  request_id TEXT NOT NULL,
  UNIQUE(actor,request_id)
);

CREATE TABLE research_executions (
  id TEXT PRIMARY KEY,
  assignment_id TEXT NOT NULL UNIQUE REFERENCES icv_assignments(id),
  workflow_id TEXT NOT NULL REFERENCES workflows(workflow_id),
  actor TEXT NOT NULL,
  request_id TEXT NOT NULL,
  status TEXT NOT NULL CHECK(status IN ('running','completed','failed')),
  started_at TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  finished_at TEXT,
  failure_reason TEXT,
  retry_count INTEGER NOT NULL DEFAULT 0 CHECK(retry_count>=0),
  next_retry_at TEXT,
  last_error TEXT,
  UNIQUE(actor,request_id)
);

CREATE TABLE research_acceptances (
  assignment_id TEXT PRIMARY KEY REFERENCES icv_assignments(id),
  actor TEXT NOT NULL,
  accepted_at TEXT NOT NULL,
  request_id TEXT NOT NULL,
  UNIQUE(actor,request_id)
);

CREATE TABLE research_assignment_slots (
  workflow_id TEXT PRIMARY KEY REFERENCES workflows(workflow_id),
  assignment_id TEXT NOT NULL UNIQUE REFERENCES icv_assignments(id)
);

CREATE TABLE workflow_results (
  result_id TEXT PRIMARY KEY,
  workflow_id TEXT NOT NULL UNIQUE REFERENCES workflows(workflow_id),
  assignment_id TEXT NOT NULL UNIQUE REFERENCES icv_assignments(id),
  execution_id TEXT NOT NULL UNIQUE REFERENCES research_executions(id),
  icv_id TEXT NOT NULL REFERENCES icv_registry(id),
  summary TEXT NOT NULL,
  payload TEXT NOT NULL CHECK(json_valid(payload)),
  created_at TEXT NOT NULL,
  request_id TEXT NOT NULL,
  actor TEXT NOT NULL,
  request_hash TEXT NOT NULL,
  UNIQUE(actor,request_id)
);

CREATE TABLE research_reviews (
  workflow_id TEXT PRIMARY KEY REFERENCES workflows(workflow_id),
  actor TEXT NOT NULL,
  request_id TEXT NOT NULL,
  reason TEXT NOT NULL CHECK(length(trim(reason)) BETWEEN 1 AND 500),
  reviewed_at TEXT NOT NULL,
  UNIQUE(actor,request_id)
);

CREATE TABLE research_runtime_events (
  id TEXT PRIMARY KEY,
  workflow_id TEXT NOT NULL REFERENCES workflows(workflow_id),
  assignment_id TEXT REFERENCES icv_assignments(id),
  icv_id TEXT,
  correlation_id TEXT NOT NULL,
  actor TEXT NOT NULL,
  event_type TEXT NOT NULL,
  created_at TEXT NOT NULL,
  details TEXT NOT NULL CHECK(json_valid(details))
);
CREATE INDEX idx_research_runtime_events_workflow ON research_runtime_events(workflow_id,created_at,id);
CREATE INDEX idx_research_execution_expiry ON research_executions(status,expires_at);

CREATE TRIGGER research_workflow_created AFTER INSERT ON workflows
WHEN json_extract(NEW.payload,'$.type')='research' BEGIN
  INSERT INTO research_runtime_events VALUES(lower(hex(randomblob(16))),NEW.workflow_id,NULL,NULL,
    NEW.correlation_id,NEW.created_by,'workflow_created',NEW.created_at,'{}');
END;
INSERT INTO research_runtime_events(id,workflow_id,assignment_id,icv_id,correlation_id,actor,event_type,created_at,details)
  SELECT lower(hex(randomblob(16))),workflow_id,NULL,NULL,correlation_id,created_by,'workflow_created',created_at,'{}'
  FROM workflows WHERE json_extract(payload,'$.type')='research';

CREATE TRIGGER research_resolution_guard BEFORE INSERT ON research_resolutions
WHEN NOT EXISTS (SELECT 1 FROM workflows w JOIN icv_registry i ON i.id=NEW.icv_id
  WHERE w.workflow_id=NEW.workflow_id AND w.status='queued' AND json_extract(w.payload,'$.type')='research'
    AND i.id='research-icv' AND i.role='research' AND i.status='active')
BEGIN SELECT RAISE(ABORT,'research resolution is not ready'); END;
CREATE TRIGGER research_resolution_event AFTER INSERT ON research_resolutions BEGIN
  INSERT INTO research_runtime_events VALUES(lower(hex(randomblob(16))),NEW.workflow_id,NULL,NEW.icv_id,
    (SELECT correlation_id FROM workflows WHERE workflow_id=NEW.workflow_id),NEW.actor,'capability_resolved',NEW.resolved_at,'{}');
END;

CREATE TRIGGER research_assignment_guard BEFORE INSERT ON icv_assignments
WHEN EXISTS (SELECT 1 FROM workflows WHERE workflow_id=NEW.workflow_id AND json_extract(payload,'$.type')='research')
 AND (NOT EXISTS (SELECT 1 FROM research_resolutions r JOIN workflows w ON w.workflow_id=r.workflow_id
   JOIN icv_registry i ON i.id=r.icv_id WHERE r.workflow_id=NEW.workflow_id AND r.icv_id=NEW.icv_id
   AND w.status='queued' AND i.status='active' AND i.role='research')
   OR EXISTS (SELECT 1 FROM icv_assignments WHERE workflow_id=NEW.workflow_id AND status!='failed'))
BEGIN SELECT RAISE(ABORT,'research assignment is not ready'); END;
CREATE TRIGGER research_assignment_event AFTER INSERT ON icv_assignments
WHEN EXISTS (SELECT 1 FROM research_resolutions WHERE workflow_id=NEW.workflow_id) BEGIN
  INSERT INTO research_assignment_slots(workflow_id,assignment_id) VALUES(NEW.workflow_id,NEW.id);
  INSERT INTO research_runtime_events VALUES(lower(hex(randomblob(16))),NEW.workflow_id,NEW.id,NEW.icv_id,
    (SELECT correlation_id FROM workflows WHERE workflow_id=NEW.workflow_id),NEW.assigned_by,'assignment_created',NEW.assigned_at,'{}');
END;
CREATE TRIGGER research_assignment_release AFTER UPDATE OF status ON icv_assignments
WHEN OLD.status IN ('assigned','accepted','running') AND NEW.status IN ('completed','failed') BEGIN
  DELETE FROM research_assignment_slots WHERE assignment_id=NEW.id;
END;

CREATE TRIGGER research_acceptance_guard BEFORE INSERT ON research_acceptances
WHEN NOT EXISTS (SELECT 1 FROM icv_assignments a JOIN icv_registry i ON i.id=a.icv_id
  JOIN workflows w ON w.workflow_id=a.workflow_id WHERE a.id=NEW.assignment_id AND a.status='assigned'
  AND i.status='active' AND i.role='research' AND w.status='queued')
BEGIN SELECT RAISE(ABORT,'research assignment cannot be accepted'); END;
CREATE TRIGGER research_acceptance_event AFTER INSERT ON research_acceptances BEGIN
  UPDATE icv_assignments SET status='accepted' WHERE id=NEW.assignment_id;
  INSERT INTO research_runtime_events
    SELECT lower(hex(randomblob(16))),a.workflow_id,a.id,a.icv_id,w.correlation_id,NEW.actor,'assignment_accepted',NEW.accepted_at,'{}'
    FROM icv_assignments a JOIN workflows w ON w.workflow_id=a.workflow_id WHERE a.id=NEW.assignment_id;
END;

CREATE TRIGGER research_execution_guard BEFORE INSERT ON research_executions
WHEN NEW.status!='running' OR NOT EXISTS (
  SELECT 1 FROM icv_assignments a JOIN workflows w ON w.workflow_id=a.workflow_id JOIN icv_registry i ON i.id=a.icv_id
  JOIN research_resolutions r ON r.workflow_id=w.workflow_id AND r.icv_id=a.icv_id
  WHERE a.id=NEW.assignment_id AND a.workflow_id=NEW.workflow_id AND a.status='accepted'
    AND w.status='queued' AND i.status='active' AND i.id='research-icv' AND i.role='research'
    AND NOT EXISTS (SELECT 1 FROM workflow_results WHERE workflow_id=w.workflow_id))
BEGIN SELECT RAISE(ABORT,'research execution is not ready'); END;
CREATE TRIGGER research_execution_start AFTER INSERT ON research_executions BEGIN
  UPDATE workflows SET status='running',updated_at=NEW.started_at,updated_by=NEW.actor,revision=revision+1,
    payload=json_set(payload,'$.status','running','$.assignedIcvs',json('["research-icv"]'))
    WHERE workflow_id=NEW.workflow_id;
  UPDATE icv_assignments SET status='running' WHERE id=NEW.assignment_id;
  INSERT INTO research_runtime_events VALUES(lower(hex(randomblob(16))),NEW.workflow_id,NEW.assignment_id,'research-icv',
    (SELECT correlation_id FROM workflows WHERE workflow_id=NEW.workflow_id),NEW.actor,'execution_started',NEW.started_at,'{}');
END;

CREATE TRIGGER research_result_guard BEFORE INSERT ON workflow_results
WHEN NOT EXISTS (SELECT 1 FROM research_executions e JOIN icv_assignments a ON a.id=e.assignment_id
  JOIN workflows w ON w.workflow_id=e.workflow_id WHERE e.id=NEW.execution_id AND e.status='running'
  AND e.workflow_id=NEW.workflow_id AND e.assignment_id=NEW.assignment_id AND a.icv_id=NEW.icv_id
  AND a.status='running' AND w.status='running')
BEGIN SELECT RAISE(ABORT,'research result is not ready'); END;
CREATE TRIGGER research_result_recorded AFTER INSERT ON workflow_results BEGIN
  UPDATE research_executions SET status='completed',finished_at=NEW.created_at WHERE id=NEW.execution_id;
  UPDATE icv_assignments SET status='completed',completed_at=NEW.created_at WHERE id=NEW.assignment_id;
  UPDATE workflows SET status='review',progress=100,updated_at=NEW.created_at,
    updated_by=NEW.actor,revision=revision+1,
    payload=json_set(payload,'$.status','review','$.progress',100)
    WHERE workflow_id=NEW.workflow_id;
  INSERT INTO research_runtime_events VALUES(lower(hex(randomblob(16))),NEW.workflow_id,NEW.assignment_id,NEW.icv_id,
    (SELECT correlation_id FROM workflows WHERE workflow_id=NEW.workflow_id),
    NEW.actor,'result_stored',NEW.created_at,'{}');
END;
CREATE TRIGGER research_result_immutable BEFORE UPDATE ON workflow_results BEGIN SELECT RAISE(ABORT,'result is immutable'); END;
CREATE TRIGGER research_result_no_delete BEFORE DELETE ON workflow_results BEGIN SELECT RAISE(ABORT,'result is immutable'); END;

CREATE TRIGGER research_execution_failure AFTER UPDATE OF status ON research_executions
WHEN OLD.status='running' AND NEW.status='failed' BEGIN
  UPDATE icv_assignments SET status='failed',completed_at=NEW.finished_at WHERE id=NEW.assignment_id AND status='running';
  UPDATE workflows SET status='failed',updated_at=NEW.finished_at,updated_by=NEW.actor,transition_reason=NEW.failure_reason,revision=revision+1,
    payload=json_set(payload,'$.status','failed') WHERE workflow_id=NEW.workflow_id AND status='running';
  INSERT INTO research_runtime_events VALUES(lower(hex(randomblob(16))),NEW.workflow_id,NEW.assignment_id,'research-icv',
    (SELECT correlation_id FROM workflows WHERE workflow_id=NEW.workflow_id),NEW.actor,'execution_failed',NEW.finished_at,
    json_object('reason',NEW.failure_reason,'retryCount',NEW.retry_count));
  INSERT INTO research_runtime_events VALUES(lower(hex(randomblob(16))),NEW.workflow_id,NEW.assignment_id,'research-icv',
    (SELECT correlation_id FROM workflows WHERE workflow_id=NEW.workflow_id),NEW.actor,'workflow_failed',NEW.finished_at,
    json_object('reason',NEW.failure_reason));
  INSERT INTO security_audit(id,event_type,actor,role,resource,details,created_at)
    VALUES(lower(hex(randomblob(16))),'runtime_failure',NEW.actor,'Governor','research_runtime',NEW.failure_reason,NEW.finished_at);
  INSERT INTO security_alerts(id,fingerprint,category,severity,count,event_count,threshold,status,notes,first_seen,last_seen,cooldown_until,created_at)
    VALUES(lower(hex(randomblob(16))),'research-runtime:'||NEW.id,'research_runtime','warning',1,1,1,'open',NEW.failure_reason,
      NEW.finished_at,NEW.finished_at,NEW.finished_at,NEW.finished_at);
END;
CREATE TRIGGER research_retry_event AFTER UPDATE OF retry_count ON research_executions
WHEN NEW.retry_count>OLD.retry_count AND NEW.status='running' BEGIN
  INSERT INTO research_runtime_events VALUES(lower(hex(randomblob(16))),NEW.workflow_id,NEW.assignment_id,'research-icv',
    (SELECT correlation_id FROM workflows WHERE workflow_id=NEW.workflow_id),NEW.actor,'retry_scheduled',strftime('%Y-%m-%dT%H:%M:%fZ','now'),
    json_object('retryCount',NEW.retry_count,'nextRetryAt',NEW.next_retry_at));
END;
CREATE TRIGGER research_review_guard BEFORE INSERT ON research_reviews
WHEN NOT EXISTS (SELECT 1 FROM workflows w JOIN workflow_results r ON r.workflow_id=w.workflow_id
  WHERE w.workflow_id=NEW.workflow_id AND w.status='review')
BEGIN SELECT RAISE(ABORT,'research result is not ready for review'); END;
CREATE TRIGGER research_review_complete AFTER INSERT ON research_reviews BEGIN
  UPDATE workflows SET status='completed',updated_at=NEW.reviewed_at,updated_by=NEW.actor,
    transition_reason=NEW.reason,revision=revision+1,
    payload=json_set(payload,'$.status','completed','$.completedAt',NEW.reviewed_at)
    WHERE workflow_id=NEW.workflow_id;
END;
CREATE TRIGGER research_completion_guard BEFORE UPDATE OF status ON workflows
WHEN OLD.status='review' AND NEW.status='completed' AND json_extract(NEW.payload,'$.type')='research'
 AND (NOT EXISTS (SELECT 1 FROM workflow_results WHERE workflow_id=NEW.workflow_id)
   OR NEW.transition_reason IS NULL OR length(trim(NEW.transition_reason))=0)
BEGIN SELECT RAISE(ABORT,'research result and review are required'); END;
CREATE TRIGGER research_completion_event AFTER UPDATE OF status ON workflows
WHEN OLD.status='review' AND NEW.status='completed' AND json_extract(NEW.payload,'$.type')='research' BEGIN
  INSERT INTO research_runtime_events VALUES(lower(hex(randomblob(16))),NEW.workflow_id,
    (SELECT assignment_id FROM workflow_results WHERE workflow_id=NEW.workflow_id),'research-icv',NEW.correlation_id,
    NEW.updated_by,'workflow_completed',NEW.updated_at,json_object('review',NEW.transition_reason));
END;
