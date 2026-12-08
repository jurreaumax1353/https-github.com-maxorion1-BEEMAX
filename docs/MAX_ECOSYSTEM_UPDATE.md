# MAX-ECOSYSTEM: operating model and update

**Status:** Additive update to the [MAX ecosystem overview](MAX_ECOSYSTEM_OVERVIEW.md). This document clarifies the relationship between the parent architecture, Institute, domain portfolios and products. It is not evidence that every named programme or product is implemented or available.

## Definition

MAX-ECOSYSTEM is the commercial, research, builder, developer and user participation layer of the MAX system. It connects knowledge and standards to products, services, programmes, licensing, integrations and communities. It is a portfolio and operating model—not one application, database, or runtime service.

UMBRELLA provides the intended parent scope. MAX Institute stewards research and knowledge. Domain portfolios define areas of work. Portal-OS1 and its APIs provide existing operational surfaces. Product teams deliver individual experiences under their own privacy, safety, authorization, support and release requirements.

```text
UMBRELLA (parent architecture; draft)
├── MAX Institute (research, standards, protocols and knowledge stewardship)
├── MAX-UNIVERSITY (intended education and learning arm)
├── Domain portfolios / ICVs
│   ├── MAX-SPORTS
│   ├── MAX-MATH / MAX-PHYSICS
│   └── other named MAX domains
└── MAX-ECOSYSTEM (participation and delivery)
    ├── research programmes and publications
    ├── products and services
    ├── builders, developers and integrations
    ├── licensing, communities and users
    └── Portal-OS1 (existing operating environment and control surface)
```

This is a conceptual map. The overlap among research, domain and product roles is intentional; the diagram does not specify runtime dependencies or imply institutional accreditation, commercial availability or operational integration.

## Institute-to-product lifecycle

```text
Need / opportunity
  → documented research question and source rights
  → Institute review (where research claims are involved)
  → domain requirements and risk assessment
  → product specification and implementation
  → tests, security/privacy review and release approval
  → delivery, support and operational monitoring
  → user feedback and observed evidence
  → reviewed revision (not silent replacement)
```

Institute review and product approval are separate decisions. An ecosystem product must not imply that MAX Institute validates claims it has not reviewed. Products should link claims to evidence, name the responsible owner, disclose limitations, and provide support and correction paths.

## MAX-SPORTS within the Ecosystem

MAX-SPORTS is a sports domain portfolio under the UMBRELLA map. **BEMAX Sports Suite V2** is the proposed sports-intelligence product family within that domain—not a sportsbook and not simply a scores/statistics destination. Its planned capabilities include:

| Capability | Intended product value | Release evidence required |
| --- | --- | --- |
| MAX-PREDICT | Game/player forecasts, projections and injury-risk signals | Licensed source data, versioned model, backtests/calibration, uncertainty, limitations and safe-use review |
| MAX-SIM | Game, season, trade and draft scenario exploration | Deterministic/replayable inputs, model version, test fixtures and transparent scenario assumptions |
| MAX-ORACLE | Decision support with summary, risk, opportunity, recommendation and confidence | Traceable evidence, explicit tradeoffs, calibrated confidence or an unavailable state, and human oversight |
| MAX-RENDER / MAX-VISION | Spatial replay, field views and perception/attention visualisations | Rights-cleared source tracking, validated coordinate semantics and clear distinction between observed and inferred data |
| Digital Twins | Versioned representations of teams, players or game contexts | Identity, consent/legal basis as applicable, provenance, freshness, access and deletion/retention policy |
| Live Game Center / BEMAX Copilot | Live context and role-gated assistant workflows | Provider health/freshness, authorization, audit, rate/usage limits and user-facing degraded states |

The table is a roadmap, not a status declaration. Sports data, video and tracking feeds may have contractual restrictions. External video authentication remains with the authorized provider; the product must not bypass access controls or redistribute protected streams. Health/injury signals are not diagnoses or medical advice. User-facing decision support must avoid unsupported guarantees.

## Shared platform and cost boundaries

Integrate through the existing Portal-OS1 identity, authorization and API contracts. Keep secrets, provider credentials and direct D1 access on trusted server-side surfaces. Preserve the existing two-Worker topology and React 19/Vite 8/React Router Portal stack. Keep the local development target at $0, do not introduce R2, and do not activate paid services unless the owner explicitly chooses them after reviewing cost, data processing, operations and rollback implications.

Any future billing or entitlement integration must preserve the existing identity model and define server-enforced entitlements, usage accounting, cancellation/refund behavior and customer support. Marketing tiers or feature names alone do not grant authorization.

## Delivery sequence and gates

1. **Inventory:** map existing app/API/runtime contracts and avoid duplicate identity, billing or provider systems.
2. **Governance and data:** establish source licensing, privacy basis, data retention and MAX Institute review scope.
3. **Foundation:** implement only the required schemas, adapters and authorization boundaries; migrations must be additive and reversible where feasible.
4. **Data layer:** normalize providers behind explicit interfaces; expose freshness, attribution, rate limits and `CONNECTED`, `DEGRADED`, `STALE`, `BLOCKED`, `DISCONNECTED` or `UNCONFIGURED` states.
5. **Models:** version prediction/simulation methods, test fixtures, provenance and uncertainty; do not present uncalibrated confidence as measured probability.
6. **Experience:** ship accessible Portal routes and visualisations that preserve existing layout and accurately distinguish live, delayed, simulated and inferred information.
7. **Operations:** test RBAC, budgets, failure paths, monitoring, audit exports and recovery; verify any paid service is owner-enabled.
8. **Release:** require documented approval, production configuration and evidence before promoting roadmap language to implemented/available.

## Current-repository cross-check

For what exists and the exact implementation limits, consult the existing [ecosystem overview](MAX_ECOSYSTEM_OVERVIEW.md), [Institute/USS contract](09_USS_INSTITUTE.md), [Portal-OS1 architecture authority](PORTAL_OS1_ARCHITECTURE_AUTHORITY.md) and [architecture index](architecture/README.md). If this update and an operational contract differ, the operational contract governs implementation. Keep the umbrella and ecosystem documents descriptive; do not use them to silently change API, identity or authorization behavior.

Related reading: [UMBRELLA overview](UMBRELLA_OVERVIEW.md) · [MAX Institute overview](MAX_INSTITUTE_OVERVIEW.md).
