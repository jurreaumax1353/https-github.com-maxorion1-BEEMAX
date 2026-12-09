## MAX-SPORTS v2 Telemetry & UI (`services/sports-v2/telemetry.ts`, `apps/pages/src/pages/sports/`)
- Compute per-model Brier score, log-loss, calibration gap, and available CLV edge with `buildMissionControlV2Telemetry(db)`; expose additive `v2Telemetry` at `/api/sports/mission-control` while preserving `systemHealth` at the root JSON object.
- Keep sports UI in the existing `apps/pages/src/pages/sports/` route tree and style additions with `.sports-portal__*` BEM classes in the co-located CSS.
