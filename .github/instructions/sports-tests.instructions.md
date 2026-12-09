---
applyTo: "tests/unit/sports/**/*"
---
- Test NFL/NBA provider normalization by mocking the actual `SportsDataWriteRepository.upsert(bundle)` contract and reusing `SAMPLE_NFL_SEED_PAYLOAD` / `SAMPLE_NBA_SEED_PAYLOAD` from `services/sports-data/seed.ts`.
- Assert the implemented league IDs, provider-normalized entity IDs, default fields, and one-bundle writer delegation; do not assume plural per-entity write methods that are not present in the repository.
- Mission-control telemetry currently lives inside `apps/worker/src/routes/sports.ts` and is exported through `sportsApi`; exercise the existing `/api/sports/mission-control` Worker request directly. Do not import an unimplemented `sportsMissionControlRouter` or claim degraded/offline classification unless the Worker route actually implements it.
- Keep test files discoverable by the root Vitest configuration and avoid adding test-only production abstractions.
