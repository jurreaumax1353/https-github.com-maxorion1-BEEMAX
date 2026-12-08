CREATE TABLE IF NOT EXISTS _rollback_guard (ok INTEGER NOT NULL CHECK(ok=1));
DELETE FROM _rollback_guard;
INSERT INTO _rollback_guard SELECT CASE WHEN (SELECT COUNT(*) FROM capability_registry)=0 THEN 1 ELSE 0 END;
DROP TABLE _rollback_guard;
DROP TRIGGER capability_registry_on_icv;
DROP TABLE capability_registry;
DELETE FROM d1_migrations WHERE name='0029_capability_registry.sql';
