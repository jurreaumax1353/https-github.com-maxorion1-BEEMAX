<!-- coderabbit-ai-generated:v1 -->

# MAX-SPORTS implementation architecture

## Scope

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:0330979281e5e97ba5c1e241866d128d146b03ce249adcb4b05b492ee5ed42be -->

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:16cd42ff256331671693a5abfd02ee6ca17883bdd108e64f11c8740be24e94c2 -->

MAX-SPORTS is a domain within the MAX ecosystem and is positioned as a domain ICV in the owner's [UMBRELLA architecture](umbrella-constitution.md). ICV-SPORTS is a component of that domain in the current implementation model; the relationship between the portfolio-level ICV and this component needs specification. Portal-OS1 and BEEMAX provide the interface and coordination. The domain may use shared services such as MAX-SIM, subject to governance. These boundaries describe a target design, not independent deployed services.

<!-- /coderabbit-ai-generated:v1 -->


<!-- /coderabbit-ai-generated:v1 -->
Keep the current monorepo and existing two Worker topology. Develop locally without paid providers or R2; enable any paid service only when the owner chooses. The ecosystem roadmap and existing security, API and ownership contracts remain in force.

## Map to the current repository

| Proposed area | Current home | Status / next step |
| --- | --- | --- |
| Sports dashboard | `apps/pages/src/pages/MaxSports.tsx` | Dedicated Portal page with local demonstrations and score comparison. |
| Team identity and form | `max-core/analytics/sports-form.ts` | User-supplied name and two score records; a descriptive margin change. No durable identity or psychological model. |
| Sports ICV | `max-core/icv/sports/`, `apps/worker/src/icvs/sports/` | Game lifecycle foundation. Worker service is request-scoped and does not persist games. |
| Simulation | `max-core/simulation/`, `apps/pages/src/components/max-sim/`, `apps/worker/src/max-sim.ts` | Reproducible toy comparisons and a reader for recorded runs; no validated game or season forecast. |
| Analytics | `max-core/analytics/`, `apps/pages/src/components/sports-form/` | Initial browser-run descriptive report. Grow into source-backed reports after data and methods are specified. |
| Vision and research | `docs/architecture/`, future research documents | Record hypotheses, assumptions and evidence. Identity physics, cognitive drift, resonance and collective consciousness are concepts requiring definitions and validation. |
| Game experience | `apps/pages/src/components/sports-replay/` | Synthetic replay; an industry-quality game-engine experience is a separate future milestone. |
| Marketplace | `apps/marketplace/`, `apps/pages/src/pages/MarketplaceOperations.tsx` | Storefront and operations foundations. Sales require verified payment settlement, entitlements and delivery. |

## Interfaces and data

The first implemented slice accepts a user-provided team name and scores for two ordered games. The identity is a display label, not a canonical registry identity. The result contains both score margins and their difference. Inputs and output remain in the browser. It makes no claim about future performance, mental states, chemistry or betting edge.

Future durable records should define stable team and game identifiers, event dates, score and source provenance, correction history, ownership, permissions and retention before introducing database tables or API endpoints. Never infer athlete confidence, resilience or leadership from scores without a defined measurement method and independent validation. Missing inputs must remain unknown.

## Target services

- **Identity:** maintain source-backed entity records and permitted attributes. Personal or sensitive data requires explicit policy and access controls.
- **Drift:** measure a documented change over a defined window, with source data, units and missing-data handling.
- **Resonance:** research hypotheses such as cohesion only after defining observable measures, consent or data rights, and evaluation methods.
- **Simulation and analytics:** record model version, inputs, assumptions and seed. Validate against held-out historical outcomes before reporting calibrated probabilities.
- **Sports intelligence and verification:** attach source timestamps, method and uncertainty; check freshness and consistency. Checks or agreement between models do not prove correctness.
- **Game engine:** consume permitted, versioned simulation data in a separately evaluated Unity, Unreal or other suitable game-engine client.
- **Marketplace:** publish reviewed reports, models or experiences only after payment, licensing and delivery controls are verified.

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:4f1e42999d3a8221f0f94a2ba0798584f9be29210464ab1cb6765a44588118a6 -->

Existing `/api/sports/games` and `/api/max-sim/games/:id/latest` retain their current contracts. The new staff-scoped `/api/sports/observations` records manually supplied final scores and source references in D1; references are not fetched or independently verified. The Governor can create records, staff can read only their own records, and repeated requests use an idempotency key. The guarded rollback refuses to remove recorded observations. Additional identity, simulation and analytics endpoints remain proposals.

<!-- /coderabbit-ai-generated:v1 -->

## Incremental delivery

1. **Local foundation:** team label and descriptive form report from manually entered scores; synthetic replay and scenario comparison in Portal. The current implementation is local and uncommitted until published.
2. **Trusted data:** choose permitted sources, establish a canonical entity and game schema, record provenance and corrections, then persist and test access control and recovery.
3. **Models and intelligence:** define drift and resonance measures; evaluate models on held-out data, calibration and reproducibility before presenting forecasts or grades.
4. **Experience and distribution:** integrate an industry-quality playable client and a reviewed Marketplace product; verify rights, payment and delivery before commercial release.

Production readiness also requires supervised operations, monitoring, security review and independent checks of account-wide costs. None of these steps establishes a guaranteed prediction or financial outcome.
