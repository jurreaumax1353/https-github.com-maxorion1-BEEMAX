<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:d96d69bb071f9ddd64cf34729d10abc4b660655319b41d9dafaf8f9cf6f40d61 -->

# Portal-OS1 Architecture

For the implemented BEEMAX kernel contracts, see the [MAX-CORE architecture](../../max-core/docs/Architecture.md), [identity and registry APIs](../../max-core/docs/Kernel.md), and [provenance and replay workflow](../../max-core/docs/Provenance.md).

<!-- /coderabbit-ai-generated:v1 -->

This directory contains the authoritative architecture and operating documentation for the MAX Institute system. Architecture documentation takes precedence over informal product claims or implementation shortcuts.

## Layer model

MAX Institute (research authority) → USS (shared reality) → MANIFOLD (universe) → ICV (identity) → BEMAX (strategic intelligence) → ICVS (governance and execution) → Portal-OS1 (operating system) → MAX-CORE (platform-neutral foundation).

## Authority and document set

- `PLAYER_EXPERIENCE_MATRIX.md` — player-facing journeys, requirements, safeguards, and acceptance signals.
- `SOVEREIGN_TRANSMISSION_SPEC.md` — identity-linked transmission envelope, validation and replay rules.
- `provider-adapters.md` — production provider interface and lifecycle states.
- `simulation-models.md` — simulation registration, replay, provenance, and confidence.
- `institute-policies.md` — policy registry and approval controls.
- `deployment-readiness.md` — required secrets and production safeguards.
- `acceptance-tests.md` — validation and release gates.

Implementation must preserve provider independence, identity continuity, lineage, deterministic replay, governance approval, measurable confidence, monitoring, recovery, and audit exports. A checklist item or health endpoint is not itself proof of production readiness.
