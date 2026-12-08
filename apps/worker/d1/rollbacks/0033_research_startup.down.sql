CREATE TABLE IF NOT EXISTS _rollback_guard (ok INTEGER NOT NULL CHECK(ok=1));
DELETE FROM _rollback_guard;
INSERT INTO _rollback_guard SELECT CASE WHEN (SELECT COUNT(*) FROM research_orchestration_jobs)=0 THEN 1 ELSE 0 END;
DROP TABLE _rollback_guard;
DROP TRIGGER research_orchestration_session_guard;
DROP TRIGGER research_orchestration_resolution_failed;
ALTER TABLE research_orchestration_jobs DROP COLUMN execution_mode;
DELETE FROM d1_migrations WHERE name='0033_research_startup.sql';
