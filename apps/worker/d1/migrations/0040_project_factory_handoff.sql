-- A reviewed project may enter the existing factory once, retaining its source.
CREATE TABLE project_factory_handoffs (
  project_id TEXT PRIMARY KEY REFERENCES orchestration_projects(id),
  product_id TEXT NOT NULL UNIQUE REFERENCES products(id),
  actor TEXT NOT NULL,
  request_key TEXT NOT NULL,
  request_hash TEXT NOT NULL,
  created_at TEXT NOT NULL,
  UNIQUE(actor, request_key)
);
CREATE TRIGGER project_factory_handoff_guard BEFORE INSERT ON project_factory_handoffs
WHEN NOT EXISTS (
  SELECT 1 FROM orchestration_projects p
  WHERE p.id=NEW.project_id AND p.actor=NEW.actor AND p.module='max-games' AND p.status='completed'
  AND EXISTS (SELECT 1 FROM orchestration_reviews r WHERE r.project_id=p.id AND r.step_id IS NULL AND r.decision='approved')
  AND EXISTS (SELECT 1 FROM orchestration_steps s WHERE s.project_id=p.id)
  AND NOT EXISTS (SELECT 1 FROM orchestration_steps s WHERE s.project_id=p.id AND s.status!='completed')
) BEGIN SELECT RAISE(ABORT,'reviewed MAX-GAMES project required'); END;
