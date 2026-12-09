---
applyTo: "apps/worker/src/routes/sports.ts,apps/worker/src/routes/api.ts,apps/worker/d1/migrations/*.sql,apps/pages/src/pages/MaxSports.tsx,apps/pages/src/hooks/useSports.ts"
---
# MAX-SPORTS release parity

- This repository uses the existing Portal Worker and D1 binding. Sports HTTP operations are implemented in `apps/worker/src/routes/sports.ts` and dispatched by `apps/worker/src/routes/api.ts`; do not introduce a parallel Hono app or a second API gateway.
- Keep the OpenAPI contract and Worker method/path behavior aligned. Add route-level tests for each documented operation and verify missing entity IDs return `404` JSON errors.
- Keep mutations bounded and authorized. Provider ingestion must use explicitly configured, approved provider adapters; never accept arbitrary upstream URLs or fetch user-supplied URLs. Protect ingestion and settlement with the existing staff identity / Governor authorization model and audit state changes.
- Grade only final games with both actual scores present. Settlement must be idempotent and link accuracy rows to the exact immutable prediction version used for grading.
- Use additive, sequential D1 migrations under `apps/worker/d1/migrations/`; never rewrite a deployed migration. Preserve the existing D1 `DB` binding and add required migration/schema tests.
- Portal sports screens belong in the established `apps/pages/src/pages/MaxSports.tsx` and existing React Router structure. Do not assume the separate `apps/pages/src/features/sports/` tree exists; verify the repository before wiring routes or navigation.
- CI must lint the actual checked-in OpenAPI files and run tests that exist in the repository. Do not add a production deploy or remote D1 migration step without explicit release approval and properly scoped secrets; local migration validation is safe for pull requests.
- Clearly label seeded baselines and unconfigured providers. Never describe synthetic simulation output as a calibrated forecast or claim live data until an approved provider is connected and verified.
