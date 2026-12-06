<!-- coderabbit-ai-generated:v1 -->

# BEEMAX foundational architecture specification v0.1

## Status and scope

This draft records the owner's conceptual BEEMAX architecture and the work needed to formalise it. [UMBRELLA-CONSTITUTION](umbrella-constitution.md) is the parent root; BEEMAX is the intelligence realisation layer above the UNIVERSE-MAX substrate in this architectural view. This does not change the operational ownership, authorisation or interfaces of the existing Portal-OS1 system. It is not evidence of a complete foundational model or deployed cross-domain runtime.

## Conceptual hierarchy

```text
UMBRELLA
    ↓
BEEMAX
    ↓
UNIVERSE-MAX
    ↓
ICV ARCHITECTURE
    ↓
MAX OPERATING STANDARD
    ↓
MAX-SIM
    ↓
MAX-VIEW
    ↓
MAX-RVM
    ↓
MAX-REALITY
    ↓
MAX-RENDER
    ↓
MAX-ECOSYSTEM
```

This is an architectural ordering, not a defined execution pipeline. The target relationship `MAX-REALITY = RVM(UNIVERSE-MAX)` still needs formal inputs, outputs and verification criteria. Rendering may present a representation but does not establish its correctness.

## Missing foundations

The following are target capabilities and specification gaps. Existing code provides partial foundations; its presence does not establish the complete engines described here.

### MAX ontology engine

Define a universal object model in which every representable object has identity, state, constraint, operator, simulation, verification, rendering and lineage capabilities. The ontology specification must define what these mean, their interfaces and how unsupported or inapplicable capabilities are represented. It must decide whether capabilities are fields, references or separate interfaces before implementation.

[UniverseObject](../../max-core/objects/UniverseObject.ts) already models identity, state, metadata, relationships and optional verification; [OntologyRegistry](../../max-core/ontology/OntologyRegistry.ts) holds type definitions. These primitives do not yet establish the universal model or its complete capability contracts.

### MAX memory layer

The target is persistent evolution through working memory, simulation memory, reality memory, institutional memory and universe memory. Define their scopes, lifecycle, relationship to objects, source provenance, access rules and retention before choosing storage. Keep observations, decisions and model inferences distinguishable, with corrections and existing history preserved. [BEEMAX persistent memory](../bemax/README.md#persistent-memory) describes existing requirements and partial foundations; it does not establish this five-level memory architecture.

### MAX reasoning engine

Provide a shared reasoning substrate for cross-ICV coordination, such as ICV-MATH → ICV-SPORTS → ICV-MARKETS. Define the inputs, evidence and uncertainty passed between domains, responsibility for decisions and how conflicting or unavailable results are handled. Existing [Portal Intelligence and BEEMAX reasoning](../bemax/README.md#8-reasoning-providers-and-orchestration) provide bounded capabilities, not a complete cross-domain reasoning engine.

### MAX orchestration engine

Define how ICVs communicate and coordinate across UNIVERSE-MAX. The owner's TCP/IP analogy expresses the need for a shared communication foundation; it does not prescribe a network protocol or establish one as implemented. Specify versioned messages, identity and authority, capability discovery, delivery, acknowledgement, retries and deduplication, failure handling, provenance and audit before implementing interoperability. Reuse and preserve the [existing supervised project orchestration](../engineering/PROJECT_ORCHESTRATION.md), which accepts bounded explicit graphs and has its own executor and review requirements. It is not yet the general cross-ICV substrate.

### MAX identity engine

Object identity must persist across state changes with a UUID, history, simulation lineage and verification lineage. Define generation, uniqueness, references, lifecycle, persistence, verification and recovery, including mappings for existing identifiers and records. [IdentityEngine](../../max-core/identity/IdentityEngine.ts) already generates UUIDs for newly created identities and supports lineage; it does not by itself provide durable object histories or simulation and verification lineage. Preserve existing identities and history through any migration.

## Maturity assessment

The owner's assessment places the architecture at **Tier 2 — Framework**: conceptual modules have relationships, while formal specifications are still emerging. This describes architectural maturity, not a certification of implementation or production readiness.

| Tier | Intended milestone |
| --- | --- |
| 1 — Concept | Architecture, language, ontology fragments and domain concepts. |
| 2 — Framework | Modules and their conceptual relationships are outlined. |
| 3 — Specification | Universe-MAX Constitution, ICV, RVM, ontology and operating standard specifications are completed. |
| 4 — Prototype | MAX-SIM, MAX-VIEW, MAX-RVM and MAX-RENDER exist as software meeting their defined contracts. |
| 5 — Ecosystem | ICV-Sports, ICV-University, ICV-Math and ICV-Markets operate together on the shared substrate. |

Existing partial software and prototypes are evidence for individual capabilities; they do not alone establish the overall tier or satisfy unspecified contracts.

## Foundational phases and existing roadmap

These phases organise the newly proposed foundational architecture. They complement the existing [MAX Sovereign Paradigm roadmap](max-sovereign-roadmap.md), [ecosystem tracker](max-ecosystem-tracker.md), [first production release](first-production-release.md) and [sports roadmap](max-sports-roadmap.md); they do not silently replace their priorities, parallel work or release gates.

1. **Specification:** Complete and review the UMBRELLA Constitution, Universe-MAX Constitution, ICV Specification, RVM Specification, Ontology Specification and Operating Standard. UMBRELLA is currently a draft; define terms, contracts and acceptance evidence for each.
2. **Kernel:** Develop the universe object model, identity engine, object registry, relationship graph and memory layer. Reuse existing primitives where their contracts fit, and plan compatible migration and recovery.
3. **Core engines:** Develop MAX-SIM, MAX-VIEW, MAX-RVM and MAX-RENDER against their specifications, preserving existing simulation and presentation contracts.
4. **First ICV:** Use ICV-Sports as the first bounded domain slice, with defined inputs, outputs and measurable verification. Build on the existing sports foundations and assess evidence against the [sports implementation architecture](max-sports-implementation.md).
5. **MAX-UNIVERSITY:** Develop knowledge, research, verification and curriculum layers with explicit interfaces and evidence.
6. **Ecosystem:** Bring MAX-Sports, MAX-University, MAX-Markets and MAX-Research onto the shared substrate, with verified interoperability and the applicable deployment and approval gates.

Phase numbers describe the proposed foundational sequence, not a commitment to postpone Marketplace, platform hardening or other work already planned in parallel. Resolve dependencies and scheduling in the existing tracker as the specifications are formalised.

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:263e12d30a611bcd7f41dc7ad53cc4f34ad177062ea9b35361d214d338654f95 -->

## Kernel prototype assessment

The owner also describes a **Tier 4 — Platform Prototype** to **Tier 5 — Operating System** progression based on repository implementation. This is a different scale from the conceptual Tier 2 framework assessment above: the repository has platform prototypes while the umbrella-wide specifications remain incomplete. Neither label is a production readiness assessment.

| Proposed milestone | Current repository evidence | Remaining work |
| --- | --- | --- |
| BEEMAX kernel | [Kernel](../../max-core/runtime/index.ts), [identity](../../max-core/identity/IdentityEngine.ts), object and ICV registries, ontology registry and runtime managers exist in MAX-CORE. There is no `max-core/kernel/` directory. | Define the complete kernel contract, durability, permissions and memory integration; reuse existing interfaces before considering a directory change. |
| Universe object system | [UniverseObject](../../max-core/objects/UniverseObject.ts) contains identity, state, metadata, relationships and optional verification; [SportsObject](../../max-core/objects/SportsObject.ts) extends it. | Define constraints, required lineage and capability contracts; the proposed object classes and universal inheritance are not established. |
| ICV runtime | [ICV runtime](../../max-core/runtime/RuntimeManager.ts) supports individual lifecycle management and in-process coordination; a separate [Worker registry](../../apps/worker/src/routes/icv-registry.ts) exists. | Specify durable, authorised cross-domain coordination, verification and recovery, and relate the registries. The `icvs/` directory is the existing ICVS workflow and policy layer, not the whole runtime. |
| Reality engine | [Simulation engine](../../max-core/simulation/engine.ts) and [verification result type](../../max-core/verification/VerificationResult.ts) provide partial primitives, including PASS, WARNING and FAIL. | Define and implement the representation → simulation → verification → reality pipeline and its evidence and transition criteria. The result type alone is not an RVM runtime. |
| Portal integration | [Portal-OS1 architecture authority](../PORTAL_OS1_ARCHITECTURE_AUTHORITY.md) assigns UI to `apps/pages/`, intelligence calculations to `portal-os/`, and enforcement to `apps/worker/`. | Connect future ICV capabilities through these existing boundaries; do not move business policy into UI or reinterpret `portal-os/` as the frontend. |
| First native ICV | [ICV-Sports](../../max-core/icv/sports/ICVSports.ts) has an in-memory game lifecycle; the [sports implementation](max-sports-implementation.md) records further local foundations. | Specify and verify a durable, source-backed, governed sports slice before treating it as a complete domain instance. |

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:c2dc7bce0a52bb02cc82b502fd1bb0d82b4907882f5039aa54187d7413cc3934 -->

The proposed runtime hierarchy is UMBRELLA → BEEMAX Kernel → Universe Object System → ICV Runtime → Portal-OS1 → Applications. Portal-OS1 remains the operating system name; `portal-os/` is an existing repository directory for intelligence calculations. This is a target view; mapping it onto the existing runtime and the conceptual hierarchy requires explicit interfaces. The documented Governor → Portal-OS1 → ICVS → MAX-CORE ownership and access rules remain in force.

<!-- /coderabbit-ai-generated:v1 -->

## Centre of gravity

<!-- /coderabbit-ai-generated:v1 -->

ICV + UNIVERSE-MAX + RVM form the owner's architectural centre of gravity: reusable identity/domain architecture, representable substrate and verification can support future domains. The precise interfaces and rules that would enable that reuse remain to be specified and tested.

## Preserved contracts and next specification work

The existing [Portal-OS1 architecture authority](../PORTAL_OS1_ARCHITECTURE_AUTHORITY.md), [runtime layer model](README.md#layer-model), [provider contracts](provider-adapters.md), security, ownership, audit and approval requirements continue to govern implementation. This conceptual placement of BEEMAX does not replace the runtime model's strategic-intelligence role or grant BEEMAX independent authority to act. Define the relationship between portfolio-level domain ICVs and existing ICV identity and specialist components before changing their contracts.

Next, formalise each phase-one document with its scope, terminology, invariants, inputs and outputs, errors, dependencies and acceptance evidence. The protocols, object schema, verification thresholds, memory boundaries and migration plan remain open until specified and reviewed.
