# UMBRELLA overview

**Status:** Orientation document aligned with the draft [UMBRELLA Constitution](architecture/umbrella-constitution.md). It describes intended scope and relationships; it is not itself an adopted constitution, an implementation claim, or a replacement for operational architecture authority.

## At a glance

UMBRELLA is the parent architecture for the MAX system. It provides a shared frame for domain portfolios, research and education, identity, governance, intelligence, simulation, representation, products and communities. **UNIVERSE-MAX** is the intended representational substrate. The model is conceptual: the names and arrows below do not prove that the layers are implemented, connected, or operating as one runtime.

```text
UMBRELLA
├── BEEMAX — strategic intelligence realisation
├── UNIVERSE-MAX — representational substrate
├── ICV architecture — identity and continuity
├── MAX Operating Standard — shared operating rules (to be specified/adopted)
├── MAX-SIM → MAX-VIEW → MAX-RVM → MAX-REALITY → MAX-RENDER
├── MAX Institute — research and knowledge authority
├── MAX-UNIVERSITY — intended education and learning arm
├── MAX-ECOSYSTEM — products, builders, users and commercial/research participation
└── Domain portfolios / ICVs
    ├── MAX-SPORTS
    ├── MAX-MATH
    ├── MAX-PHYSICS
    ├── MAX-MARKETS
    ├── MAX-RESEARCH
    ├── MAX-CITY STATES
    ├── MAX-LEARNING
    ├── MAX-HEALTH
    └── MAX-ECONOMICS
```

The diagram is an organising map, not a dependency graph or execution sequence. A domain can simultaneously be a research subject, an Institute programme, an ICV, and an Ecosystem product area. The draft Constitution remains the source for intended parent scope and specification inheritance.

## Responsibilities and boundaries

| Area | Intended responsibility | Current repository relationship |
| --- | --- | --- |
| UMBRELLA | Parent scope, shared principles and specification inheritance | Draft architecture document; not a runtime service |
| MAX Institute | Research stewardship, standards, protocols and governed knowledge | The Institute and USS contracts are described in [`09_USS_INSTITUTE.md`](09_USS_INSTITUTE.md); actual records and provider readiness depend on configured runtime and adopted content |
| MAX-ECOSYSTEM | Products, institutions, builders, developers, users, licensing and participation | Ecosystem map and product surfaces are documented; a named product or folder alone does not establish a live offering |
| MAX-SPORTS | Sports-domain research and intelligence products | Portfolio/domain designation; Sports Suite V2 is a product direction unless its capabilities are independently implemented and validated |
| Portal-OS1 | Operating environment and control surface | Existing application/runtime layer, with its own operational contracts |
| BEMAX | Intelligence and recommendation surface | Existing command and intelligence capabilities have documented limits; do not imply a trained general intelligence model |
| ICVS | Governance and controlled execution | Existing workflow and policy components; it does not confer authority beyond explicit contracts |
| MAX-CORE | Shared, platform-neutral foundation | Existing core library; domain models must be separately versioned and validated |

Operational behavior remains governed by the [Portal-OS1 architecture authority](PORTAL_OS1_ARCHITECTURE_AUTHORITY.md), the relevant runtime/API contracts, and the architecture index—not by this overview. Preserve identity continuity, least privilege, provenance, explicit uncertainty, deterministic replay where supported, auditability, provider independence, and recoverability.

## MAX Institute and MAX-ECOSYSTEM relationship

The Institute is the knowledge and research authority; the Ecosystem is the participation and delivery layer. The Institute can steward research, standards and evidence. The Ecosystem can turn reviewed knowledge into products, programmes, integrations and community experiences. Neither role automatically approves the other: research review is not a product release, and commercial adoption is not scientific validation.

A responsible path from idea to product is:

```text
Question or need
  → research proposal and provenance
  → explicit methods, assumptions and uncertainty
  → review under applicable Institute policy
  → domain specification and implementation
  → validation and release approval
  → Ecosystem delivery with support, privacy and lifecycle controls
  → observed outcomes returned as evidence (not silently treated as proof)
```

Each transition needs an accountable actor, versioned artifacts, decision records and a defined failure/recovery path. No stage should be represented as complete solely because it appears in a roadmap or document.

## MAX-SPORTS / Sports Suite V2 placement

MAX-SPORTS is a domain within UMBRELLA's portfolio and may be studied through MAX Institute and delivered through MAX-ECOSYSTEM. The proposed Sports Suite V2 product surface includes:

- **MAX-PREDICT:** game/player forecasts with probability, range and confidence metadata.
- **MAX-SIM:** versioned game, season, trade and draft simulations.
- **MAX-ORACLE:** evidence-linked recommendations with risk, opportunity and confidence.
- **MAX-RENDER / MAX-VISION:** replay, spatial views and explicitly scoped perception/attention analysis.
- **Digital Twins:** governed, consent-aware representations with source, freshness and limitations visible.
- **Live Game Center and BEMAX Copilot:** user-facing live intelligence and role-gated staff workflows.

These are product goals, not a claim that data-provider rights, calibrated models, production endpoints, 3D rendering, subscriptions, or the complete product exist today. Keep them behind existing Portal identity, authorization and API boundaries. A sports data adapter must identify its provider, licensing/attribution obligations, freshness and outage state. Predictions and simulations must disclose inputs, assumptions, model version, uncertainty and provenance. Injury-related output must not be presented as medical advice. External video remains provider-authenticated; do not proxy or store protected streams without authorization.

Follow the established deployment constraints: preserve the existing two-Worker topology and React/Vite Portal stack; keep local development at the stated $0 target; do not add R2 or paid services by default. Enable optional paid services only through an explicit owner decision and documented cost/operational review.

## Specification and implementation sequence

1. **Formalise:** define UMBRELLA and domain terms, authority, invariants, review rights, privacy and acceptance evidence.
2. **Research:** register real questions, methods, sources, assumptions and uncertainty through Institute processes; do not fabricate findings or councils.
3. **Specify:** give each domain capability versioned inputs/outputs, permissions, failure modes, retention and reproducibility requirements.
4. **Build:** implement against existing Portal/API/Worker contracts, with migrations and provider adapters reviewed independently.
5. **Validate:** add deterministic fixtures, authorization tests, provider failure tests, accessible UI checks, and operational recovery evidence.
6. **Release:** require appropriate review, monitoring, rollback/compensation plans and verified production configuration.

## Reading order

- [Draft UMBRELLA Constitution](architecture/umbrella-constitution.md) — parent scope and intended specification inheritance.
- [MAX Institute and USS contracts](09_USS_INSTITUTE.md) — existing registry, governance, simulation and provider boundaries.
- [MAX ecosystem overview](MAX_ECOSYSTEM_OVERVIEW.md) — ecosystem organising map and current repo context.
- [MAX ecosystem update](MAX_ECOSYSTEM_UPDATE.md) — Institute-to-product operating model and Sports Suite placement.
- [Architecture index](architecture/README.md) — authoritative operational and technical architecture documents.
