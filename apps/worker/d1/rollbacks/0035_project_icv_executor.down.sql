CREATE TABLE IF NOT EXISTS _rollback_guard (ok INTEGER NOT NULL CHECK(ok=1));
DELETE FROM _rollback_guard;
INSERT INTO _rollback_guard SELECT CASE WHEN (SELECT COUNT(*) FROM project_icv_operations)=0 THEN 1 ELSE 0 END;
DROP TABLE _rollback_guard;
DROP TRIGGER project_icv_no_delete;
DROP TRIGGER project_icv_response_immutable;
DROP TABLE project_icv_operations;
DELETE FROM d1_migrations WHERE name='0035_project_icv_executor.sql';
