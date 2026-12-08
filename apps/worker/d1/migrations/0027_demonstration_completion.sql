ALTER TABLE workflow_results ADD COLUMN origin TEXT NOT NULL DEFAULT 'manual' CHECK(origin IN ('manual','demonstration'));
DROP TRIGGER research_result_recorded;
CREATE TRIGGER research_result_recorded AFTER INSERT ON workflow_results BEGIN
  UPDATE research_executions SET status='completed',finished_at=NEW.created_at WHERE id=NEW.execution_id;
  UPDATE icv_assignments SET status='completed',completed_at=NEW.created_at WHERE id=NEW.assignment_id;
  UPDATE workflows SET status='review',progress=100,updated_at=NEW.created_at,updated_by=NEW.actor,revision=revision+1,
    payload=json_set(payload,'$.status','review','$.progress',100) WHERE workflow_id=NEW.workflow_id;
  INSERT INTO research_runtime_events VALUES(lower(hex(randomblob(16))),NEW.workflow_id,NEW.assignment_id,NEW.icv_id,
    (SELECT correlation_id FROM workflows WHERE workflow_id=NEW.workflow_id),NEW.actor,'result_stored',NEW.created_at,'{}');
  INSERT INTO research_reviews(workflow_id,actor,request_id,reason,reviewed_at)
    SELECT NEW.workflow_id,'runtime-demonstration','auto-'||NEW.execution_id,
      'Automated demonstration check; no research was performed or approved for production use.',NEW.created_at
    WHERE NEW.origin='demonstration';
END;
