<!-- coderabbit-ai-generated:v1 -->

# Persistent world proof: implementation scope

## Objective

Prove a small, owner-scoped world in Portal-OS1 using the existing Worker and D1. The broader target is for a user to create an identity and world, enter, create an agent through BEEMAX, advance time, leave and return to persistent changes. The first implementation should show exactly which parts are connected and should not claim that an unconfigured AI provider or live multi-user world is operating.

## Initial model

- The world is fictional, with bounded grid coordinates and a player identity chosen by the owner. One simulated hour passes per explicit advance; a day has 24 hours.
- Physics accepts a directional movement and checks the bounds and blocked cells before updating position. This is a small grid model, not realistic physics.
- A resident's relationship and faction reputation are derived from explicit interactions and retained with world state. Memory consists only of selected interaction facts, not a claim of human cognition.
- Render the same state as a 2D map and a simple 3D scene when the browser supports it. Both are presentations of the model, not separate authoritative simulations.
- Persist world state and revisions per authenticated owner in D1. Writes are authorized and checked against a revision to prevent silent lost updates. Do not store secrets or free-form personal data in the example world.

## Target integration and limits

Portal-OS1 remains React/Vite. The Worker enforces identity and authorization; BEEMAX integration must use an existing authorized tool or a separately verified implementation. Model-backed NPC reasoning must use the existing provider and budget controls and fail clearly when unavailable. A scripted response is not BEEMAX AI. World Durable Objects, background queues, real-time federation and continuous offline simulation require separate implementation and validation. R2 is deferred; use no new asset bucket. No new paid service is enabled.

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:d497076920c2d281988e1ff1b7340dedf0737129ac062016f92dcafb9bc2eff1 -->

## Implemented prototype and remaining work

The local proof supplies owner-scoped world creation, a player name, a bounded grid with movement and collision, explicit simulation time advancement through the existing MAX-CORE simulation engine, scripted guide interactions, relationship/reputation counters, a recent event list and D1 persistence. A 2D map and a basic 3D adapter read the same saved state. Concurrent writes use a version check; the Governor controls mutations. The 3D view requires WebGL.

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:0cd81862ffe4b6f6dcd026c809e81b842d9e6cda6498c27a9449cdbc8e6b39ff -->

The Governor can enable a BEEMAX guide in the saved world and request a response based on the saved clock, interaction count, last interaction and reputation. This uses the existing free-tier Workers AI provider and accounting controls; no player or world name is sent. The response is a suggestion and is not stored as a world transition. Tests use a synthetic provider; a real configured provider has not been verified. The existing scripted greeting remains available separately.

On explicit entry, the world clock catches up by one simulated hour per elapsed real hour since the last world change, up to 168 hours. Further elapsed time is discarded. This is bounded catch-up on return, not background or continuous execution. Durable Object world actors, autonomous agent activity, separate identity and memory stores, real XR and shared MAX-SPORTS consumption remain unimplemented. The prototype does not satisfy the full vertical slice until the required integrations are built and verified.

<!-- /coderabbit-ai-generated:v1 -->

## Acceptance

<!-- /coderabbit-ai-generated:v1 -->

Create a world and identity, enter, interact with a resident, advance time, reload and see the saved world and interaction. Verify ownership isolation, authorization, invalid inputs, conflicting writes, both views and error recovery. Demonstrate BEEMAX agent creation separately before claiming the complete vertical slice. Run relevant typecheck, tests and build and apply the existing release and Governor approval gates before deployment.
