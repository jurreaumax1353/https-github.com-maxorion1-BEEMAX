## MAX-SPORTS D1 Schema & Migrations
- Place D1 SQL migrations in `apps/worker/d1/migrations/` using the next sequential filename; do not introduce a parallel `migrations/` directory.
- Keep SQLite DDL additive and idempotent where possible, using `CREATE TABLE IF NOT EXISTS`, `CREATE INDEX IF NOT EXISTS`, and `INSERT OR IGNORE` for baseline reference rows such as `league_nfl` and `league_nba`.
- Store timestamps as ISO-8601 `TEXT`, probabilities and projected values as `REAL`, and boolean flags as `INTEGER CHECK (... IN (0, 1))`.
- Preserve prediction lineage with `UNIQUE (prediction_id, version_number)` snapshots and link each settled accuracy record to the precise prediction version graded.
- Never modify an already-applied migration. Create a new numbered migration for schema evolution and add indexes for the repository's sports `WHERE` and `ORDER BY` access patterns.
