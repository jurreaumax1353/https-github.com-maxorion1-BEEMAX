CREATE TABLE runtime_event_metadata (
  event_id TEXT PRIMARY KEY REFERENCES research_runtime_events(id),
  severity TEXT NOT NULL CHECK(severity IN ('info','warning','error')),
  message TEXT NOT NULL
);
INSERT INTO runtime_event_metadata(event_id,severity,message)
  SELECT id,CASE WHEN event_type IN ('execution_failed','workflow_failed') THEN 'error' WHEN event_type IN ('resolution_failed','assignment_rejected','retry_scheduled') THEN 'warning' ELSE 'info' END,
    replace(event_type,'_',' ') FROM research_runtime_events;
CREATE TRIGGER runtime_event_metadata_create AFTER INSERT ON research_runtime_events BEGIN
  INSERT INTO runtime_event_metadata(event_id,severity,message)
    VALUES(NEW.id,CASE WHEN NEW.event_type IN ('execution_failed','workflow_failed') THEN 'error' WHEN NEW.event_type IN ('resolution_failed','assignment_rejected','retry_scheduled') THEN 'warning' ELSE 'info' END,replace(NEW.event_type,'_',' '));
END;
CREATE INDEX idx_runtime_events_assignment ON research_runtime_events(assignment_id);
CREATE INDEX idx_runtime_events_type ON research_runtime_events(event_type);
CREATE INDEX idx_runtime_events_created ON research_runtime_events(created_at DESC);
CREATE VIEW runtime_assignments AS
  SELECT a.id AS assignment_id,a.workflow_id,a.icv_id,a.status,COALESCE(e.retry_count,0) AS retry_count,
    e.failure_reason,e.last_error,e.next_retry_at,a.reason,a.assigned_at,e.started_at,a.completed_at,
    CASE WHEN e.status='failed' THEN e.finished_at ELSE NULL END AS failed_at
  FROM icv_assignments a LEFT JOIN research_executions e ON e.assignment_id=a.id;
CREATE VIEW runtime_results AS
  SELECT result_id,workflow_id,assignment_id,icv_id,summary,payload,created_at FROM workflow_results;
CREATE VIEW runtime_events AS
  SELECT e.rowid AS sequence,e.id AS event_id,e.workflow_id,e.assignment_id,e.icv_id,e.event_type,m.severity,e.correlation_id,
    m.message,e.actor,e.created_at,e.details FROM research_runtime_events e JOIN runtime_event_metadata m ON m.event_id=e.id;
