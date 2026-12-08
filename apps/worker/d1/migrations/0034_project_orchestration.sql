-- Project steps own separate workflows; existing research runtime invariants remain unchanged.
CREATE TABLE orchestration_projects (
  id TEXT PRIMARY KEY, name TEXT NOT NULL, module TEXT NOT NULL,
  status TEXT NOT NULL CHECK(status IN ('queued','running','paused','review','completed','failed','cancelled')),
  actor TEXT NOT NULL, session_id TEXT REFERENCES staff_sessions(id), correlation_id TEXT NOT NULL,
  request_key TEXT NOT NULL, request_hash TEXT NOT NULL,
  created_at TEXT NOT NULL, updated_at TEXT NOT NULL,
  UNIQUE(actor,request_key)
);
CREATE TABLE orchestration_starts (
  id TEXT PRIMARY KEY, project_id TEXT NOT NULL REFERENCES orchestration_projects(id), actor TEXT NOT NULL,
  session_id TEXT REFERENCES staff_sessions(id), request_key TEXT NOT NULL, created_at TEXT NOT NULL,
  UNIQUE(actor,request_key)
);
CREATE TRIGGER orchestration_start_guard BEFORE INSERT ON orchestration_starts WHEN NOT EXISTS (
  SELECT 1 FROM orchestration_projects p WHERE p.id=NEW.project_id AND p.actor=NEW.actor AND p.status IN ('queued','paused')
) BEGIN SELECT RAISE(ABORT,'project cannot be started'); END;
CREATE TRIGGER orchestration_started AFTER INSERT ON orchestration_starts BEGIN
  UPDATE orchestration_projects SET status='running',session_id=NEW.session_id,updated_at=NEW.created_at WHERE id=NEW.project_id;
END;
CREATE TABLE orchestration_steps (
  id TEXT PRIMARY KEY, project_id TEXT NOT NULL REFERENCES orchestration_projects(id),
  workflow_id TEXT NOT NULL UNIQUE REFERENCES workflows(workflow_id),
  assignment_id TEXT NOT NULL UNIQUE, step_key TEXT NOT NULL,
  name TEXT NOT NULL, capability TEXT NOT NULL, icv_id TEXT NOT NULL REFERENCES icv_registry(id),
  status TEXT NOT NULL CHECK(status IN ('pending','running','review','completed','failed')),
  attempts INTEGER NOT NULL DEFAULT 0, next_attempt_at TEXT NOT NULL,
  lease_owner TEXT, lease_expires_at TEXT, failure_code TEXT,
  created_at TEXT NOT NULL, updated_at TEXT NOT NULL,
  UNIQUE(project_id,step_key), UNIQUE(project_id,id)
);
CREATE INDEX orchestration_steps_due ON orchestration_steps(status,next_attempt_at,lease_expires_at);
CREATE TABLE orchestration_dependencies (
  project_id TEXT NOT NULL REFERENCES orchestration_projects(id),
  step_id TEXT NOT NULL, depends_on TEXT NOT NULL,
  PRIMARY KEY(step_id,depends_on), CHECK(step_id!=depends_on),
  FOREIGN KEY(project_id,step_id) REFERENCES orchestration_steps(project_id,id),
  FOREIGN KEY(project_id,depends_on) REFERENCES orchestration_steps(project_id,id)
);
CREATE TABLE orchestration_results (
  id TEXT PRIMARY KEY, step_id TEXT NOT NULL UNIQUE REFERENCES orchestration_steps(id),
  lease_owner TEXT NOT NULL, summary TEXT NOT NULL, payload TEXT NOT NULL CHECK(json_valid(payload)),
  created_at TEXT NOT NULL
);
CREATE TABLE orchestration_reviews (
  id TEXT PRIMARY KEY, project_id TEXT NOT NULL REFERENCES orchestration_projects(id),
  step_id TEXT UNIQUE REFERENCES orchestration_steps(id), actor TEXT NOT NULL,
  request_key TEXT NOT NULL, reason TEXT NOT NULL, decision TEXT NOT NULL CHECK(decision IN ('approved','rejected')), reviewed_at TEXT NOT NULL,
  UNIQUE(actor,request_key)
);
CREATE TABLE orchestration_events (
  id TEXT PRIMARY KEY, project_id TEXT NOT NULL REFERENCES orchestration_projects(id),
  step_id TEXT REFERENCES orchestration_steps(id), event_type TEXT NOT NULL, actor TEXT NOT NULL,
  correlation_id TEXT NOT NULL, details TEXT NOT NULL CHECK(json_valid(details)), created_at TEXT NOT NULL
);
CREATE INDEX orchestration_events_project ON orchestration_events(project_id,created_at,id);
CREATE TRIGGER orchestration_project_created AFTER INSERT ON orchestration_projects BEGIN
  INSERT INTO orchestration_events VALUES(lower(hex(randomblob(16))),NEW.id,NULL,'project_created',NEW.actor,NEW.correlation_id,'{}',NEW.created_at);
END;
CREATE TRIGGER orchestration_project_state AFTER UPDATE OF status ON orchestration_projects WHEN OLD.status!=NEW.status BEGIN
  INSERT INTO orchestration_events VALUES(lower(hex(randomblob(16))),NEW.id,NULL,'project_'||NEW.status,NEW.actor,NEW.correlation_id,'{}',NEW.updated_at);
END;
CREATE TRIGGER orchestration_step_claimed AFTER UPDATE OF status ON orchestration_steps WHEN OLD.status='pending' AND NEW.status='running' BEGIN
  UPDATE orchestration_projects SET updated_at=NEW.updated_at WHERE id=NEW.project_id;
  UPDATE workflows SET status='running',updated_at=NEW.updated_at,updated_by=(SELECT actor FROM orchestration_projects WHERE id=NEW.project_id),
    revision=revision+1,payload=json_set(payload,'$.status','running','$.assignedIcvs',json_array(NEW.icv_id)) WHERE workflow_id=NEW.workflow_id AND status='queued';
  INSERT OR IGNORE INTO icv_assignments(id,workflow_id,icv_id,status,assigned_by,assigned_at,reason)
    SELECT NEW.assignment_id,NEW.workflow_id,NEW.icv_id,'assigned',actor,NEW.updated_at,'Project step' FROM orchestration_projects WHERE id=NEW.project_id;
  UPDATE icv_assignments SET status='accepted' WHERE id=NEW.assignment_id AND status='assigned';
  UPDATE icv_assignments SET status='running' WHERE id=NEW.assignment_id AND status='accepted';
  INSERT INTO orchestration_events SELECT lower(hex(randomblob(16))),NEW.project_id,NEW.id,'step_started',actor,correlation_id,
    json_object('workflowId',NEW.workflow_id,'assignmentId',NEW.assignment_id,'icvId',NEW.icv_id,'attempt',NEW.attempts),NEW.updated_at FROM orchestration_projects WHERE id=NEW.project_id;
END;
CREATE TRIGGER orchestration_result_guard BEFORE INSERT ON orchestration_results WHEN NOT EXISTS (
  SELECT 1 FROM orchestration_steps s JOIN orchestration_projects p ON p.id=s.project_id
  JOIN icv_registry i ON i.id=s.icv_id JOIN icv_assignments a ON a.id=s.assignment_id JOIN workflows w ON w.workflow_id=s.workflow_id
  WHERE s.id=NEW.step_id AND s.status='running' AND s.lease_owner=NEW.lease_owner AND s.lease_expires_at>NEW.created_at
  AND p.status='running' AND i.status='active' AND a.status='running' AND w.status='running'
) BEGIN SELECT RAISE(ABORT,'project step lease or state invalid'); END;
CREATE TRIGGER orchestration_result_recorded AFTER INSERT ON orchestration_results BEGIN
  UPDATE icv_assignments SET status='completed',completed_at=NEW.created_at WHERE id=(SELECT assignment_id FROM orchestration_steps WHERE id=NEW.step_id);
  UPDATE workflows SET status='review',progress=100,updated_at=NEW.created_at,updated_by=(SELECT p.actor FROM orchestration_projects p JOIN orchestration_steps s ON s.project_id=p.id WHERE s.id=NEW.step_id),
    revision=revision+1,payload=json_set(payload,'$.status','review','$.progress',100) WHERE workflow_id=(SELECT workflow_id FROM orchestration_steps WHERE id=NEW.step_id);
  UPDATE orchestration_steps SET status='review',lease_owner=NULL,lease_expires_at=NULL,updated_at=NEW.created_at WHERE id=NEW.step_id;
  INSERT INTO orchestration_events SELECT lower(hex(randomblob(16))),s.project_id,s.id,'result_stored',p.actor,p.correlation_id,
    json_object('resultId',NEW.id,'requiresReview',1),NEW.created_at FROM orchestration_steps s JOIN orchestration_projects p ON p.id=s.project_id WHERE s.id=NEW.step_id;
END;
CREATE TRIGGER orchestration_result_immutable BEFORE UPDATE ON orchestration_results BEGIN SELECT RAISE(ABORT,'project result is immutable'); END;
CREATE TRIGGER orchestration_result_no_delete BEFORE DELETE ON orchestration_results BEGIN SELECT RAISE(ABORT,'project result is immutable'); END;
CREATE TRIGGER orchestration_review_guard BEFORE INSERT ON orchestration_reviews WHEN
  (NEW.step_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM orchestration_steps s JOIN orchestration_projects p ON p.id=s.project_id WHERE s.id=NEW.step_id AND s.project_id=NEW.project_id AND s.status='review' AND p.status='running'))
  OR (NEW.step_id IS NULL AND NOT EXISTS (SELECT 1 FROM orchestration_projects WHERE id=NEW.project_id AND status='review'))
  OR length(trim(NEW.reason)) NOT BETWEEN 1 AND 500
BEGIN SELECT RAISE(ABORT,'review is not ready'); END;
CREATE TRIGGER orchestration_reviewed AFTER INSERT ON orchestration_reviews BEGIN
  UPDATE workflows SET status='completed',updated_at=NEW.reviewed_at,updated_by=NEW.actor,transition_reason=NEW.reason,revision=revision+1,
    payload=json_set(payload,'$.status','completed','$.completedAt',NEW.reviewed_at)
    WHERE NEW.decision='approved' AND NEW.step_id IS NOT NULL AND workflow_id=(SELECT workflow_id FROM orchestration_steps WHERE id=NEW.step_id) AND status='review';
  UPDATE orchestration_steps SET status='completed',updated_at=NEW.reviewed_at WHERE id=NEW.step_id AND NEW.decision='approved';
  UPDATE orchestration_steps SET status='failed',failure_code='REVIEW_REJECTED',updated_at=NEW.reviewed_at WHERE id=NEW.step_id AND NEW.decision='rejected';
  UPDATE orchestration_projects SET status='review',updated_at=NEW.reviewed_at
    WHERE id=NEW.project_id AND NEW.step_id IS NOT NULL AND status='running'
    AND NOT EXISTS (SELECT 1 FROM orchestration_steps WHERE project_id=NEW.project_id AND status!='completed');
  UPDATE orchestration_projects SET status='completed',updated_at=NEW.reviewed_at WHERE id=NEW.project_id AND NEW.step_id IS NULL AND NEW.decision='approved' AND status='review';
  UPDATE orchestration_projects SET status='failed',updated_at=NEW.reviewed_at WHERE id=NEW.project_id AND NEW.step_id IS NULL AND NEW.decision='rejected' AND status='review';
  INSERT INTO orchestration_events SELECT lower(hex(randomblob(16))),NEW.project_id,NEW.step_id,'review_recorded',NEW.actor,correlation_id,
    json_object('reviewId',NEW.id,'reason',NEW.reason,'decision',NEW.decision),NEW.reviewed_at FROM orchestration_projects WHERE id=NEW.project_id;
END;
CREATE TRIGGER orchestration_step_reclaimed AFTER UPDATE OF lease_owner ON orchestration_steps
WHEN OLD.status='running' AND NEW.status='running' AND OLD.lease_owner IS NOT NEW.lease_owner BEGIN
  UPDATE orchestration_projects SET updated_at=NEW.updated_at WHERE id=NEW.project_id;
  INSERT INTO orchestration_events SELECT lower(hex(randomblob(16))),NEW.project_id,NEW.id,'step_reclaimed',actor,correlation_id,
    json_object('attempt',NEW.attempts),NEW.updated_at FROM orchestration_projects WHERE id=NEW.project_id;
END;
CREATE TRIGGER orchestration_step_failed AFTER UPDATE OF status ON orchestration_steps WHEN OLD.status!='failed' AND NEW.status='failed' BEGIN
  UPDATE icv_assignments SET status='failed',completed_at=NEW.updated_at WHERE id=NEW.assignment_id AND status='running';
  UPDATE workflows SET status='failed',updated_at=NEW.updated_at,updated_by=COALESCE((SELECT actor FROM orchestration_reviews WHERE step_id=NEW.id AND decision='rejected'),(SELECT actor FROM orchestration_cancellations WHERE project_id=NEW.project_id),(SELECT actor FROM orchestration_projects WHERE id=NEW.project_id)),
    transition_reason=NEW.failure_code,revision=revision+1,payload=json_set(payload,'$.status','failed') WHERE workflow_id=NEW.workflow_id AND status IN ('running','review');
  UPDATE orchestration_projects SET status='failed',updated_at=NEW.updated_at WHERE id=NEW.project_id AND status='running';
  INSERT INTO orchestration_events SELECT lower(hex(randomblob(16))),NEW.project_id,NEW.id,'step_failed',COALESCE((SELECT actor FROM orchestration_reviews WHERE step_id=NEW.id AND decision='rejected'),(SELECT actor FROM orchestration_cancellations WHERE project_id=NEW.project_id),actor),correlation_id,
    json_object('code',NEW.failure_code,'attempt',NEW.attempts),NEW.updated_at FROM orchestration_projects WHERE id=NEW.project_id;
  INSERT INTO security_audit(id,event_type,actor,role,resource,details,created_at)
    SELECT lower(hex(randomblob(16))),'project_execution_failed',COALESCE((SELECT actor FROM orchestration_reviews WHERE step_id=NEW.id AND decision='rejected'),(SELECT actor FROM orchestration_cancellations WHERE project_id=NEW.project_id),actor),'Governor','project_orchestration',json_object('projectId',NEW.project_id,'stepId',NEW.id,'code',NEW.failure_code),NEW.updated_at
    FROM orchestration_projects WHERE id=NEW.project_id;
END;

CREATE TRIGGER orchestration_step_retry AFTER UPDATE OF status ON orchestration_steps WHEN OLD.status='running' AND NEW.status='pending' BEGIN
  INSERT INTO orchestration_events SELECT lower(hex(randomblob(16))),NEW.project_id,NEW.id,'step_retry_scheduled',actor,correlation_id,
    json_object('code',NEW.failure_code,'attempt',NEW.attempts,'nextAttemptAt',NEW.next_attempt_at),NEW.updated_at FROM orchestration_projects WHERE id=NEW.project_id;
END;

CREATE TRIGGER orchestration_project_paused AFTER UPDATE OF status ON orchestration_projects WHEN OLD.status='running' AND NEW.status='paused' BEGIN
  UPDATE orchestration_steps SET status='pending',lease_owner=NULL,lease_expires_at=NULL,failure_code='AUTHORIZATION_PAUSED',
    next_attempt_at=NEW.updated_at,updated_at=NEW.updated_at WHERE project_id=NEW.id AND status='running';
END;

CREATE TABLE orchestration_cancellations (
  id TEXT PRIMARY KEY, project_id TEXT NOT NULL UNIQUE REFERENCES orchestration_projects(id), actor TEXT NOT NULL,
  request_key TEXT NOT NULL, reason TEXT NOT NULL CHECK(length(trim(reason)) BETWEEN 1 AND 500), created_at TEXT NOT NULL,
  UNIQUE(actor,request_key)
);
CREATE TRIGGER orchestration_cancellation_guard BEFORE INSERT ON orchestration_cancellations WHEN NOT EXISTS (
  SELECT 1 FROM orchestration_projects WHERE id=NEW.project_id AND status IN ('queued','running','paused','review')
) BEGIN SELECT RAISE(ABORT,'project cannot be cancelled'); END;
CREATE TRIGGER orchestration_cancelled AFTER INSERT ON orchestration_cancellations BEGIN
  UPDATE orchestration_projects SET status='cancelled',updated_at=NEW.created_at WHERE id=NEW.project_id;
  UPDATE workflows SET status=CASE WHEN status='review' THEN 'failed' ELSE 'cancelled' END,updated_at=NEW.created_at,updated_by=NEW.actor,
    transition_reason=NEW.reason,revision=revision+1,payload=json_set(payload,'$.status',CASE WHEN status='review' THEN 'failed' ELSE 'cancelled' END)
    WHERE workflow_id IN (SELECT workflow_id FROM orchestration_steps WHERE project_id=NEW.project_id AND status IN ('pending','running','review'))
    AND status IN ('queued','running','review');
  UPDATE orchestration_steps SET status='failed',failure_code='PROJECT_CANCELLED',lease_owner=NULL,lease_expires_at=NULL,updated_at=NEW.created_at
    WHERE project_id=NEW.project_id AND status IN ('pending','running','review');
  INSERT INTO orchestration_events SELECT lower(hex(randomblob(16))),NEW.project_id,NULL,'cancellation_recorded',NEW.actor,correlation_id,
    json_object('reason',NEW.reason),NEW.created_at FROM orchestration_projects WHERE id=NEW.project_id;
END;
-- In-flight sibling calls are fenced whenever any step fails.
CREATE TRIGGER orchestration_project_failed AFTER UPDATE OF status ON orchestration_projects WHEN OLD.status='running' AND NEW.status='failed' BEGIN
  UPDATE orchestration_steps SET status='pending',failure_code='PROJECT_FAILURE_PAUSE',lease_owner=NULL,lease_expires_at=NULL,
    next_attempt_at=NEW.updated_at,updated_at=NEW.updated_at WHERE project_id=NEW.id AND status='running';
END;
CREATE TABLE orchestration_retries (
  id TEXT PRIMARY KEY, project_id TEXT NOT NULL REFERENCES orchestration_projects(id), step_id TEXT NOT NULL REFERENCES orchestration_steps(id),
  actor TEXT NOT NULL, session_id TEXT REFERENCES staff_sessions(id), request_key TEXT NOT NULL,
  reason TEXT NOT NULL CHECK(length(trim(reason)) BETWEEN 1 AND 500), created_at TEXT NOT NULL,
  UNIQUE(actor,request_key)
);
CREATE TRIGGER orchestration_retry_guard BEFORE INSERT ON orchestration_retries WHEN NOT EXISTS (
  SELECT 1 FROM orchestration_projects p JOIN orchestration_steps s ON s.project_id=p.id
  JOIN icv_registry i ON i.id=s.icv_id JOIN capability_registry c ON c.default_icv_id=i.id AND c.capability_name=s.capability
  WHERE p.id=NEW.project_id AND p.actor=NEW.actor AND p.status='failed' AND s.id=NEW.step_id AND s.status='failed'
  AND i.status='active' AND i.role=s.capability AND NOT EXISTS (SELECT 1 FROM orchestration_results r WHERE r.step_id=s.id)
) BEGIN SELECT RAISE(ABORT,'project step cannot be retried'); END;
CREATE TRIGGER orchestration_retried AFTER INSERT ON orchestration_retries BEGIN
  UPDATE orchestration_projects SET status='running',session_id=NEW.session_id,updated_at=NEW.created_at WHERE id=NEW.project_id;
  UPDATE workflows SET status='queued',progress=0,updated_at=NEW.created_at,updated_by=NEW.actor,transition_reason=NEW.reason,revision=revision+1,
    payload=json_set(payload,'$.status','queued','$.progress',0) WHERE workflow_id=(SELECT workflow_id FROM orchestration_steps WHERE id=NEW.step_id) AND status='failed';
  UPDATE icv_assignments SET status='assigned',completed_at=NULL WHERE id=(SELECT assignment_id FROM orchestration_steps WHERE id=NEW.step_id) AND status='failed';
  UPDATE orchestration_steps SET status='pending',attempts=0,failure_code=NULL,lease_owner=NULL,lease_expires_at=NULL,
    next_attempt_at=NEW.created_at,updated_at=NEW.created_at WHERE id=NEW.step_id;
  INSERT INTO orchestration_events SELECT lower(hex(randomblob(16))),NEW.project_id,NEW.step_id,'step_retry_requested',NEW.actor,correlation_id,
    json_object('reason',NEW.reason),NEW.created_at FROM orchestration_projects WHERE id=NEW.project_id;
END;
