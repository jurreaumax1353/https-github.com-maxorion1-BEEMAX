---
applyTo: "services/sports-data/seed.ts,scripts/seed-sports-d1.ts"
---
- Sample sports data is synthetic and must never be presented as provider-sourced live evidence.
- Keep seed writes idempotent and consistent with `apps/worker/d1/migrations/`. Write parent league/team rows before dependent game, player, standing, and injury rows.
- Use a D1 batch for transactional local fixture bootstrap. Do not connect to remote D1 or apply production migrations from the seed runner.
- Keep fixture IDs and foreign-key references aligned with the MAX-SPORTS migrations and API mappers.
