---
applyTo: "services/sports-data/seed.ts,scripts/seed-sports-d1.ts"
---
- Sample sports data must be explicitly identified as synthetic fixtures, never provider-sourced live data or model evidence.
- Populate fixture rows through `NflDataProvider.ingest(...)` and `NbaDataProvider.ingest(...)` so seeding follows the same provider normalization and D1 upsert path as ingestion.
- Keep provider writes idempotent, transactional where practical, and aligned with the current `apps/worker/d1/migrations/` schema.
- The seed runner must use an explicitly provided local D1 binding. Do not connect to remote D1 or apply production migrations from a seed script.
