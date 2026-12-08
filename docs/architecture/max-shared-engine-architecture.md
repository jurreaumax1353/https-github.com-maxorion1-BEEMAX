<!-- coderabbit-ai-generated:v1 -->

# Shared engine architecture for MAX-GAMES and MAX-SPORTS

## Intent and status

The owner proposes shared engines as ecosystem infrastructure consumed by industry products. This is a target architecture, not a claim that the named engines are complete, deployed, independently validated or more capable than other products. Engine assets, game products and sports models need implementation and evaluation before production claims can be made.

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:f7a383e42e95e7db8bdd38d8b6bcd282f6a7354e37aebbd39fabe784cc851163 -->

```text
UMBRELLA
└── MAX-ECOSYSTEM (among other scopes)
    ├── Portal-OS1: runtime services, permissions, workflows and operations
    ├── BEEMAX: interaction and coordination of authorized work
    ├── MAX-CORE: identity, memory, knowledge and governance foundations
    ├── Shared engines: physics, render, graphics, simulation, AI, quantum and XR
    └── Industries: MAX-GAMES, MAX-SPORTS and future domains
```

The [UMBRELLA constitution](umbrella-constitution.md) describes the broader parent architecture and its overlapping domain scopes.


<!-- /coderabbit-ai-generated:v1 -->
MAX-GAMES and MAX-SPORTS own their experiences, domain rules, content and product decisions. Shared engine components provide reusable capabilities through defined interfaces. MAX-SIM remains multi-domain, including sports and the proposed identity model. Other potential consumers include education, training, media and research.

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:8d765aa64156f7dcee2c97c0887b35fbb8b7b37618ebe17dd52778ce19ae42c7 -->

## Proposed world and presence loop

The owner's proposed loop is MAX-WORLD → MAX-IDENTITY → QUANTUM-XR → BEEMAX → action → MAX-WORLD. MAX-WORLD owns a model's rules, events, resources and timeline; MAX-IDENTITY describes model entities, relationships, goals and memory; QUANTUM-XR describes presence and perspective; BEEMAX interprets state and coordinates authorized actions. These are proposed responsibilities, not evidence of an operating loop, scientific identity physics, actual XR support or autonomous agents.

MAX-PHYSICS supplies specified motion and interaction rules beneath world models. MAX-RENDER composes scenes and viewpoints, while MAX-GRAPHICS supplies visual materials, lighting and effects. Games and sports can share these interfaces while providing their own domain data and rules. Do not infer that the same implementation is suitable for both until their contracts and tests establish it.

The [persistent world proof](persistent-world-proof.md) defines a small fictional scenario and identifies what is necessary before claiming the complete BEEMAX-to-world path.

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:66b6fd3ebfbd41a88487f110855895254e87465e9568ff61475f8f4f33a889c8 -->

## BEEMAX and model providers

BEEMAX is the intended orchestration layer; GPT-class and other compatible models are replaceable reasoning providers subject to explicit configuration, budget, privacy and authorization controls. The proposed intelligence roles are:

- **Design:** assist with drafting worlds, mechanics, factions, missions and domain rules for human review.
- **Simulation:** propose NPC decisions or world events within the model's authorized rules; the simulation engine remains authoritative for accepted state transitions.
- **Identity interpretation:** use permitted player history, preferences and relationships with clear data controls and uncertainty; do not infer sensitive traits or claim access to a person's inner state.
- **Presence:** adapt an experience to authorized context if a suitable XR or other presence interface is implemented.

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:264eda9cc6951e7abe0b9f958abc00008f5b333b0a4aa409f795202039407986 -->

Provider replacement requires compatible interfaces, behavior and privacy testing. The world proof has an opt-in BEEMAX guide that sends bounded interaction facts through the existing free-tier Workers AI route; its provider has been exercised synthetically, not verified live. Its scripted greeting remains separate. The broader design, autonomous simulation and presence capabilities are not established by this prototype.

<!-- /coderabbit-ai-generated:v1 -->

## Proposed responsibilities

<!-- /coderabbit-ai-generated:v1 -->

<!-- /coderabbit-ai-generated:v1 -->

| Shared component | Intended responsibility | Example consumers |
| --- | --- | --- |
| MAX-PHYSICS | Motion, interactions, environmental rules and state evolution as specified by a model | Games, sports and other simulations |
| MAX-RENDER | Scene presentation, cameras and rendering or XR adapters | Games, sports and XR experiences |
| MAX-GRAPHICS | Materials, shaders, lighting and visual effects usable by renderers | Games and sports |
| MAX-SIM | Execute versioned models and scenarios and record inputs and outputs for replay | Games, sports and other simulations |
| MAX-AI | Reusable AI services under existing authorization and provider controls | BEEMAX and approved industry workflows |
| MAX-QUANTUM and QUANTUM-XR | Proposed compute and immersive capabilities whose interfaces and evidence remain to be defined | Future approved applications |

These names are architectural boundaries, not a requirement to split the repository or introduce new services. Physics rules must not be inferred from presentation; rendering consumes state and does not by itself establish model accuracy. XR and quantum terminology does not establish a quantum computing implementation or device support.

## Boundaries for implementation

1. Define model-owned, versioned state, inputs, rules and events. Specify units, valid ranges, assumptions and uncertainty for each domain.
2. Keep simulation transitions separate from presentation. Pass a versioned snapshot or event stream to a rendering adapter; let a consumer own camera and interaction choices. Inputs that change state go through the relevant authorized simulation interface.
3. Let graphics supply reusable assets and rendering configuration without coupling sports or game logic to a particular renderer. Define asset ownership and usage rights before distribution.
4. Record model version, inputs and any random seed needed to reproduce a supported run. Verify reproducibility for each implementation; do not promise global determinism or validated forecasting without evidence.
5. Use Portal-OS1 for existing identity, access, workflow and audit controls; BEEMAX and ICVs may request only configured and authorized capabilities. Existing Governor approval and release gates remain in force.
6. Retain the React/Vite Portal and current infrastructure constraints. A shared interface does not require a new Worker, paid provider, R2, or replacement of existing contracts.

## Current evidence

- [MAX-CORE simulation engine](../../max-core/simulation/engine.ts) provides a model step contract and an explicitly invoked logical tick. Its history and transition receipts are local to an engine instance; a global clock or distributed runtime is not established.
- The [sports replay](../../apps/pages/src/components/sports-replay/ReplayScene.tsx) renders a synthetic scene with Three.js in the browser. It is a product-specific prototype, not an extracted shared render or graphics engine.
- The [identity simulation proposal](max-sim-identity-proposal.md) preserves sports and other simulation models; its identity concepts and predictive claims remain unimplemented and unvalidated.

## Implementation sequence

1. Select one concrete game or sports scenario and document its input, domain rules, expected output and visual quality requirements.
2. Test the existing simulation contract against that scenario; add only the reusable engine behavior the two consumers demonstrably need while retaining existing callers and deterministic replay guarantees where applicable.
3. Define a versioned scene data boundary and extract a renderer only when it is consumed by both experiences. Preserve the existing replay until the replacement passes its behavior and browser checks.
4. Connect the game and sports experiences to approved, verifiable models and data. Verify authorization, provenance, accessibility, performance and failure behavior across the integration.
5. Complete the [first-release evidence](first-production-release.md#release-evidence) and existing release gates before requesting Governor approval. Additional engines and XR targets follow concrete requirements and validation.
