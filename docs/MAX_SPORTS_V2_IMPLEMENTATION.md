# MAX-SPORTS API baseline

This migration adds the D1 catalog and versioned analysis records used by the first MAX-SPORTS API slice. It reuses the authenticated Portal Worker and existing D1 binding; it does not add a Worker, paid Cloudflare service, provider secret, or R2 bucket.

## Routes delivered

The existing Worker now exposes the OpenAPI contract's games, teams, players, standings, injuries, simulations, predictions, accuracy placeholders, and mission-control paths under `/api/sports`. Simulation inputs are bounded (1–25,000 runs), seeded, and stored for replay. Prediction snapshots are versioned and immutable after deactivation; each new active snapshot is retained in D1.

## Important model/provider status

The initial simulation and prediction implementation is explicitly a neutral, seeded baseline, not a trained or calibrated sports model. Its outputs are suitable for API wiring and deterministic UI development only. Accuracy endpoints return an empty sample until final scores and model grading are implemented. Provider adapters are unconfigured and no live schedule, injury feed, or video access is claimed. Populate catalog records through an approved provider/import process before treating the output as decision intelligence. External video-provider accounts remain external.

The required migration is `apps/worker/d1/migrations/0043_max_sports_core.sql`. Apply with the repository's existing `npm run db:migrate:local`; remote application remains an owner-controlled deployment action. Keep the existing two-Worker topology, free development posture, and no-R2 policy.
