CREATE TABLE project_icv_operations (
  step_id TEXT PRIMARY KEY REFERENCES orchestration_steps(id),
  project_id TEXT NOT NULL REFERENCES orchestration_projects(id),
  request_hash TEXT NOT NULL,
  model TEXT NOT NULL,
  status TEXT NOT NULL CHECK(status IN ('running','completed','uncertain')),
  response TEXT CHECK(response IS NULL OR json_valid(response)),
  lease_until TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX project_icv_operations_status ON project_icv_operations(status,lease_until);
CREATE TRIGGER project_icv_response_immutable BEFORE UPDATE ON project_icv_operations
WHEN OLD.status IN ('completed','uncertain') BEGIN SELECT RAISE(ABORT,'project ICV operation is immutable'); END;
CREATE TRIGGER project_icv_no_delete BEFORE DELETE ON project_icv_operations BEGIN SELECT RAISE(ABORT,'project ICV operation is immutable'); END;
