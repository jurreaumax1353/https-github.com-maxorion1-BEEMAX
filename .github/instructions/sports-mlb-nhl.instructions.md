## MAX-SPORTS v2 MLB/NHL
- Use `MlbDataProvider` and `NhlDataProvider` to normalize team, game, and starter IDs idempotently and persist normalized bundles via `SportsDataWriteRepository.upsert(bundle)`.
- Keep `services/sports-v2/sport-profiles.ts` deterministic for a fixed seed; use the negative-binomial profile for MLB and Poisson for NHL.
- Additive D1 schema changes belong in the next numbered migration under `apps/worker/d1/migrations/`.
