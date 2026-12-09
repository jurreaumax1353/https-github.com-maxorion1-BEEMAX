---
applyTo: "apps/worker/d1/migrations/**/*.sql"
---
- Enable `PRAGMA foreign_keys = ON;` in sports schema migrations and define explicit foreign keys for relationships between sports entities.
- Keep migrations additive and idempotent where possible (`CREATE TABLE/INDEX IF NOT EXISTS`, `INSERT OR IGNORE` for reference rows). Never edit an applied migration; add the next sequentially numbered migration.
- Store timestamps as ISO-8601 `TEXT`, probabilities and projected values as `REAL`, and boolean flags as `INTEGER CHECK (... IN (0, 1))`.
- Index columns used by sports API filters and ordering, including `league_id`, `team_id`, `game_id`, `season`, `game_date`, `settled_at`, and `model_version`.
- Prediction history must retain immutable, uniquely numbered snapshots per prediction. Accuracy rows must link to the exact prediction version used for grading.
- The Worker currently stores active snapshots in `sports_predictions` with `version_number`, `active`, and `created_at`; align migrations and backfills with this established schema.
