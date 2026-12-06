<!-- coderabbit-ai-generated:v1 -->

# MAX-GAMES production pipeline: proposed

## Purpose and status

Develop games and apps from an idea through a governed release on web, Portal-OS1 and, where supported, iOS and Android. This is a proposed pipeline within the [Games Lane](max-games-lane.md), not an implemented mobile or game production service. The MAX Institute charter describes simulation and Portal concepts but does not establish a formal MAX-GAMES division.

## 1. Idea intake

Concepts may originate in Identity, Media, Cognitive, Narrative and Daily Brief lanes, MAX-SIM research, sports analytics or educational systems. Intake can propose a game, simulation, interactive, learning or forecasting experience. The owner and Governor choose what to pursue; source rights and evidence remain attached.

## 2. Classification

| Class | Illustrative projects | Proposed platforms |
| --- | --- | --- |
| Micro-games | Prediction, quizzes, memory, patterns, daily challenges | Web, iOS, Android |
| Mobile games | Sports management, decision, education, forecasting, identity | iOS, Android |
| Simulation games | Sports, ecosystem, market, governance, identity | Web, desktop, mobile |
| Narrative games | Interactive stories, alternate-reality games, documentary and franchise worlds | Web, mobile |

Classification does not establish that a project has been built or is suitable for every platform.

## 3. Simulation and intelligence

Candidate MAX-SIM capabilities include simulation, probability, risk, scenarios, forecasts and decision modeling, using sports, user, learning or simulation data where permitted. Proposed AI uses include NPC behavior, balancing and scenario or narrative generation. Define each model, source, access policy and evaluation before presenting results as reliable or personal traits as measured.

## 4. Client builds

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:aaf862b0e852d317e6ce68d89f0bd3d1242771d39d5e295fa335a0ff882de1ab -->

The existing Portal is React, Vite and TypeScript; retain its current layout and Marketplace look and feel. Next.js is a proposed alternative and is not an approved migration. The owner proposed Flutter and Flame for the Selene & The Wanderer client across web and mobile; React Native and Expo were also proposed options. Choose and validate the client toolchain per project and target device after checking rights, hardware, performance and the owner's budget. See the [proposed orchestrator](max-game-orchestrator-v2.md) for the specialist roles and lifecycle.

<!-- /coderabbit-ai-generated:v1 -->

A shared design system and identity layer are goals, not proof of cross-platform sessions or compatibility.

## 5. Backend

Cloudflare Workers and D1 are existing foundations. PostgreSQL, Supabase, Clerk and Auth.js are proposed alternatives or integrations requiring a separate design and compatibility review; they do not replace current authentication or data contracts by declaration. R2 remains out of scope for now. Preserve the existing secure delivery interface while the [D1 asset storage choice](max-marketplace-portal.md) is resolved.

## 6. Publishing

- **Web:** concept → prototype → test → authorized deployment through the configured Portal or product entry point.
- **iOS:** concept → prototype → beta → TestFlight → App Store review and release.
- **Android:** concept → prototype → beta → internal testing → Google Play review and release.

Each release requires a real build, device and accessibility checks, asset and distribution rights, security, review and rollback. Mobile platforms and account requirements have not been verified for this project. A web build does not automatically establish native or store availability.

## 7. Portfolio direction

1. Forecasting, sports prediction, pattern recognition and Daily Brief games.
2. Decision and identity simulations, strategy games and educational systems games.
3. Sports Manager Universe, MAX-SIM World, Governance Simulator and Ecosystem Simulator.
4. Connected game network, shared identity, cross-platform economy and the wider Umbrella game ecosystem.

These phases are ideas for sequencing, not completed products or a decision to exclude any advanced feature from the first release. Final first-release scope remains to be confirmed.

## Coordination and release gates

Intake → classification → suitable simulation and AI services → shared backend → reviewed builds for supported platforms → permitted release → consent-aware analytics → human-reviewed improvements. BEEMAX and specialist ICVs can coordinate only through implemented capabilities and existing permissions; automated game creation and multi-platform publishing are not established.

Preserve the existing two-Worker topology, no R2 for now and the $0 development target. Paid services, store accounts and higher limits require the owner's choice. Verify account-wide costs, payment settlement, entitlements, delivery and recovery before a commercial release.
