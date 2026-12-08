CREATE TABLE IF NOT EXISTS _rollback_guard (ok INTEGER NOT NULL CHECK(ok=1));
DELETE FROM _rollback_guard;
INSERT INTO _rollback_guard SELECT CASE WHEN (SELECT COUNT(*) FROM project_factory_handoffs)=0 THEN 1 ELSE 0 END;
DROP TABLE _rollback_guard;
DROP TRIGGER project_factory_handoff_guard;
DROP TABLE project_factory_handoffs;
DELETE FROM d1_migrations WHERE name='0040_project_factory_handoff.sql';
