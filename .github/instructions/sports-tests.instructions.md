---
applyTo: "tests/unit/sports/**/*"
---
- Test NFL/NBA provider normalization by mocking the actual `SportsDataWriteRepository.upsert(bundle)` contract and reusing `SAMPLE_NFL_SEED_PAYLOAD` / `SAMPLE_NBA_SEED_PAYLOAD` from `services/sports-data/seed.ts`.
- Assert implemented league IDs, provider-normalized entity IDs, default fields, and one-bundle writer delegation; do not assume plural per-entity write methods that are not implemented.
- Mission-control telemetry lives in `apps/worker/src/routes/sports.ts` and is exported through `sportsApi`; exercise the existing `/api/sports/mission-control` Worker request directly.
- Keep test files discoverable by the root Vitest configuration and avoid adding test-only production abstractions.
- Verify `runScheduledSportsJob` against unsettled final games with non-null scores and no settled `sports_accuracy` prediction-version rows; stub `globalThis.fetch` rather than making live network calls.
- In `tests/unit/sports/accuracy-service.test.ts`, assert exact `brierScore`, `spreadError`, `spreadAccurate`, `totalError`, and `totalAccurate` values for both within-threshold and out-of-threshold margins/totals, and verify non-final or null-score games reject cleanly.
