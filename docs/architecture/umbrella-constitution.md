<!-- coderabbit-ai-generated:v1 -->

# UMBRELLA-CONSTITUTION: parent architecture (draft v1)

## Status and purpose

UMBRELLA is the parent architecture and root asset of the MAX system. Its purpose is to coordinate every representable domain. It contains all universes, ICVs, ecosystems and reality layers in the owner's architecture. This document records the owner's direction as a draft root constitution for subsequent specifications; it does not establish legal ownership, a deployed service, or completed implementation.

## Architectural commitments

1. **Parent scope:** Every MAX universe, ICV, ecosystem and reality layer belongs within UMBRELLA's architectural scope. UMBRELLA provides the common frame for coordinating them.
2. **Substrate:** UNIVERSE-MAX is the substrate for everything representable, including objects, states, simulations, worlds, mathematics, markets, research, sports, learning and physics. The owner's name MAX-UNIVERSE refers to this universe scope; this document uses UNIVERSE-MAX consistently.
3. **Domain ICVs:** MAX-SPORTS, MAX-UNIVERSITY, MAX-MATH and MAX-PHYSICS are domain ICVs in the owner's portfolio positioning. The proposed domain ICVs also include ICV-MATH, ICV-PHYSICS, ICV-SPORTS, ICV-MARKETS, ICV-LEARNING, ICV-RESEARCH, ICV-ECONOMICS, ICV-CITYSTATES and ICV-UNIVERSITY. Their detailed identities, interfaces and relationships require specification.
4. **Common standard:** The MAX Operating Standard is intended to govern shared operation across ICVs and the layers below it. Its rules and enforcement mechanisms require a separate specification.
5. **Representation:** The target relationship is `MAX-REALITY = RVM(UNIVERSE-MAX)`. MAX-REALITY is the verified representation layer. This formula expresses the intended architecture; the inputs, outputs, verification criteria and reality transition remain to be defined and validated. A representation is not verified merely because it passes through a named module.
6. **Ecosystem:** MAX-ECOSYSTEM is the commercial, research, builder, developer and user layer. Its scope includes products, institutes, licensing, communities, universities, SDKs, terminals and platforms.
7. **Education:** MAX-UNIVERSITY is UMBRELLA's educational arm, intended for knowledge generation, preservation and verification. Its scope includes MAX-MATH, MAX-PHYSICS, MAX-SPORTS, MAX-MARKETS, MAX-RESEARCH and MAX-ECOSYSTEM.

These scopes overlap: a domain can be an ICV in the portfolio, a subject of MAX-UNIVERSITY and a participant in MAX-ECOSYSTEM. Containment describes architectural scope, not a claim that each item has exactly one parent or is an independently operating service.

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:1f8d901b6fec2fdac0c90ea4b670280dacb75f2fe932797f057573948445640b -->

## Complete stack

The owner's updated conceptual ordering is:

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

BEEMAX is the intelligence realisation layer above UNIVERSE-MAX in this view. The updated ordering places MAX-REALITY before MAX-RENDER; it is an architectural ordering, not a specified execution pipeline. The formula above does not yet specify the technical sequence among simulation, view, verification and rendering. See the [BEEMAX foundational architecture draft](beemax-foundational-architecture-v0.1.md) for missing foundations and formalisation phases.

UMBRELLA's named scope also includes MAX-UNIVERSITY, MAX-MATH, MAX-PHYSICS, MAX-SPORTS, MAX-MARKETS, MAX-RESEARCH, MAX-CITY STATES, MAX-LEARNING, MAX-HEALTH and MAX-ECONOMICS. Further representable domains may be brought into the architecture.


<!-- /coderabbit-ai-generated:v1 -->
## Foundational model architecture

The following groups describe the proposed conceptual coverage for a BEEMAX foundational model. They do not establish a trained model or complete technical contracts.

| Layer | Proposed components |
| --- | --- |
| Cognitive | MAX, ICV, representation theory, ontology |
| Simulation | MAX-SIM, universe state, object model |
| Verification | MAX-RVM, verification standards, reality transition |
| Visualisation | MAX-RENDER, MAX-VIEW |
| Ecosystem | MAX-ECOSYSTEM, MAX-UNIVERSITY |
| Governance | UMBRELLA, MAX Constitution, MAX Operating Standard |

See the [BEEMAX foundation model direction](beemax-foundation-model.md) for the model's current evidence and outstanding requirements.

## Specification inheritance and IP stack

UMBRELLA-CONSTITUTION is the root from which the other specifications derive their scope and common principles. Each specification must define its own terms, interfaces and evidence, and identify any dependency on another specification. This ordering does not imply the documents already exist or are approved.

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:eb2ae6c1aa74558c1a8ba899ae0c516a4af7aeb5c81826ac4307354a05a2d04e -->

```text
UMBRELLA-CONSTITUTION (root; this draft)
├── UNIVERSE-MAX-CONSTITUTION
├── UNIVERSE-MAX Specification v1
├── ICV-SPECIFICATION v1
├── RVM-SPECIFICATION v1
├── MAX-ONTOLOGY v1
├── MAX-OPERATING-STANDARD v1
├── MAX-UNIVERSITY
├── MAX-ECOSYSTEM
├── MAX-SPORTS
├── MAX-MATH
└── MAX-PHYSICS
```

<!-- /coderabbit-ai-generated:v1 -->

The five versioned specifications are the next formalisation targets. Define their responsibilities, terminology, boundaries, inputs and outputs, invariants, failure states and acceptance evidence before deriving implementation requirements. Resolve how they reference one another as those documents are written. MAX Constitution is a governance concept in the proposed model; its relationship to UMBRELLA-CONSTITUTION needs explicit definition rather than an assumed equivalence.

## Relationship to existing contracts

This root describes the owner's parent architecture and portfolio positioning. The existing [Portal-OS1 architecture authority](../PORTAL_OS1_ARCHITECTURE_AUTHORITY.md) continues to govern operational ownership, access controls and approvals; the [runtime layer model](README.md#layer-model) continues to describe the existing system's roles. The existing ICV identity layer and the ICV-SPORTS component remain distinct implementation concepts until their relationship to portfolio-level ICVs is specified. No runtime interfaces, permissions, audit rules or stored history change through this document.

The next step is to formalise and review the five specifications, then derive implementations and acceptance tests from them. Concept → specification → implementation remains a progression, not evidence that a capability is complete.
