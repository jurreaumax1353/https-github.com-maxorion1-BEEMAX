CREATE TABLE IF NOT EXISTS _rollback_guard (ok INTEGER NOT NULL CHECK(ok=1));
DELETE FROM _rollback_guard;
INSERT INTO _rollback_guard SELECT CASE WHEN (SELECT COUNT(*) FROM workflow_results)=0 THEN 1 ELSE 0 END;
DROP TABLE _rollback_guard;
DROP TRIGGER research_result_recorded;
CREATE TRIGGER research_result_recorded AFTER INSERT ON workflow_results BEGIN UPDATE research_executions SET status='completed',finished_at=NEW.created_at WHERE id=NEW.execution_id; UPDATE icv_assignments SET status='completed',completed_at=NEW.created_at WHERE id=NEW.assignment_id; UPDATE workflows SET status='review',progress=100,updated_at=NEW.created_at,updated_by=NEW.actor,revision=revision+1,payload=json_set(payload,'$.status','review','$.progress',100) WHERE workflow_id=NEW.workflow_id; INSERT INTO research_runtime_events VALUES(lower(hex(randomblob(16))),NEW.workflow_id,NEW.assignment_id,NEW.icv_id,(SELECT correlation_id FROM workflows WHERE workflow_id=NEW.workflow_id),NEW.actor,'result_stored',NEW.created_at,'{}'); END;
ALTER TABLE workflow_results DROP COLUMN origin;
DELETE FROM d1_migrations WHERE name='0027_demonstration_completion.sql';
