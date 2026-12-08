<!-- coderabbit-ai-generated:v1 -->

# Selene & The Wanderer: initial product brief

## Status

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:d54f554396abb44a827f802b957b62dc0d52dc290307d81afa110d6d5d6bccb7 -->

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:4492cf22b7495e4819a526f902219617fdb39a4448f1c2273f985fc6e1e42d4b -->

Selected by the owner as the first MAX-GAMES pipeline proof. The [Flutter client](../../apps/selene_wanderer/README.md) contains a small playable draft; its story and visuals are not approved canon or a release commitment.

<!-- /coderabbit-ai-generated:v1 -->

<!-- /coderabbit-ai-generated:v1 --> It belongs to the broader [MAX-GAME-ORCHESTRATOR proposal](../architecture/max-game-orchestrator-v2.md) and [first production release plan](../architecture/first-production-release.md).

## Product intent

Create an interactive narrative experience using Portal-OS1, BEEMAX and specialist ICVs through a supervised creation process. The proposal names Selene, the Wanderer and Abysswalkers. Their identities, relationships, world, storyline and gameplay are not specified in the repository. Existing owner-provided canon or an explicitly labeled draft must be reviewed before it is treated as authoritative.

## Intended platforms and integration

- Proposed game client: Flutter and Flame, targeting web, iOS and Android after separate build and device validation.
- Portal-OS1: existing React/Vite interface for navigation and governed operations; a separate game client must not require an unapproved Portal migration.
- BEEMAX and specialist ICVs: coordinate only through implemented capabilities and permissions. The existing research, analysis, writing and review project is a foundation, not a game-building runtime.
- MAX-GAMES and Marketplace: present and distribute the approved experience after rights, publication authority, settlement, entitlements and delivery are verified.
- Firebase services were proposed for the game backend and require architecture, security and cost review before use. Cloudflare Workers and D1 remain existing platform foundations.

## Creation workflow

Lore concept → canon bible → narrative design → gameplay loop → screens and navigation → client build → QA → store assets → authorized publication and maintenance. The proposed specialist roles and ten-stage lifecycle are described in the [orchestrator proposal](../architecture/max-game-orchestrator-v2.md). Existing Governor approval and audit requirements continue to apply.

## Open decisions

- Approved story, world rules, characters, artwork and rights; whether the owner wants a draft for review.
- Player objective, meaningful actions, core loop, accessibility and target visual quality.
- First supported devices and sequence, toolchain feasibility, performance and asset budget.
- Backend identity and data contracts, player privacy, storage and any provider costs.
- Concrete acceptance criteria, testing, moderation, publication and recovery responsibilities.

## Evidence before release

A reviewable brief and approved canon; a playable build that meets the chosen interaction and visual goals; tests on each supported target; verified rights and security; Governor approval; working publication and delivery; and documented operating and rollback procedures. App Store, Google Play and web releases each need their own verified build and authorization. This brief does not certify them.

Keep the existing two-Worker topology, no R2 for now and the $0 development target. Paid services, store accounts or higher limits require the owner's choice and cost review.
