<!-- coderabbit-ai-generated:v1 -->

# BEEMAX and Portal-OS1: MAX ecosystem overview

This overview records the owner's MAX organising map. It is a guide to the ecosystem and a target for future work; listing a subject or folder does not establish that it is implemented, connected or deployed.

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:a193434129170b64f05c7e6d1667a26a43aa5db18a91f8b1df04e03d97dc16c6 -->

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:2d00ff951c5bb36aaee8713bc37bb7dc5c5ae935945f172415b1bc9c4d00cf33 -->

## Ecosystem hierarchy

[UMBRELLA-CONSTITUTION](architecture/umbrella-constitution.md) defines UMBRELLA as the parent architecture and root asset of the MAX system. BEEMAX is the intelligence realisation layer above the UNIVERSE-MAX substrate in the owner's conceptual stack.

```text
UMBRELLA → BEEMAX → UNIVERSE-MAX → ICV ARCHITECTURE → MAX OPERATING STANDARD
    → MAX-SIM → MAX-VIEW → MAX-RVM → MAX-REALITY → MAX-RENDER → MAX-ECOSYSTEM
```

This is a conceptual ordering, not a proven runtime pipeline. UMBRELLA also contains MAX-UNIVERSITY and the other named domains; their scopes may overlap. The constitution records the domain list, educational arm, representation formula and specification inheritance. The [BEEMAX foundational architecture](architecture/beemax-foundational-architecture-v0.1.md) records the proposed foundations and their relationship to existing roadmaps.


<!-- /coderabbit-ai-generated:v1 -->


<!-- /coderabbit-ai-generated:v1 -->
## Organising folders

These paths are at the repository root. The folders provide places for future material; their presence does not imply a working service or model.

```text
/MAX-ARCHITECTURE
    /physics
    /math
    /quantum
    /reality
    /virtual
    /identity
    /memory
    /knowledge
    /sim
    /universe

/PLATFORM
    /portal-os
    /max-core
    /max-compute
    /bemax
    /icv-runtime

/SOVEREIGNTIES
    /sport
    /games
    /media
    /finance
    /law
    /foundation
    /private

/FUTURE
    /biology
    /time
    /consciousness
    /planetary
    /orbital
    /oceanic
```

**MAX-ARCHITECTURE** groups the foundational sciences and concepts, identity, memory, knowledge, simulation and universe topics. **PLATFORM** groups the operating environment, shared core, computation, BEEMAX and ICV runtime. **SOVEREIGNTIES** identifies the named domains. **FUTURE** identifies additional areas for later exploration.

## BEEMAX and Portal-OS1 today

- [Portal-OS1](../README.md) is the operating environment and control surface for the MAX ecosystem. The Portal frontend is in [`apps/pages`](../apps/pages/) and the Worker API is in [`apps/worker`](../apps/worker/).
- BEEMAX provides chat, memory retrieval and supported Portal navigation through the command surface. The configured Portal chat route uses Workers AI. See the [model direction](architecture/beemax-foundation-model.md) for the project-controlled model goal and the limits of the existing prototype.
- [MAX-CORE](../max-core/) contains the shared platform foundation. [ICVS](../icvs/) contains reusable workflow and policy components. The [MAX Sovereign Paradigm roadmap](architecture/max-sovereign-roadmap.md) describes proposed MAX-COMPUTE and other future work.
- MAX-SIM in the BEEMAX command surface loads a recorded scenario; that action does not start a new simulation. Optional [web search](../services/beemax-model/WEB-SEARCH-SETUP.md) requires its own service and credentials.

The new organising folders are separate from existing implementation paths. This map describes a different view of the ecosystem from the existing runtime and governance hierarchy; it does not change the rules in the [Portal-OS1 architecture authority](PORTAL_OS1_ARCHITECTURE_AUTHORITY.md). In particular, Portal-OS1 consumes MAX-CORE, and public and staff access remain separate. The [production readiness audit](audit/PRODUCTION_READINESS_MATRIX.md) is a dated snapshot of remaining verification work.
