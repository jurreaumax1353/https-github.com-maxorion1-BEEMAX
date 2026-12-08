<!-- coderabbit-ai-generated:v1 -->

# MAX-GAME-ORCHESTRATOR v2: proposed operating model

## Status and authority

This is a proposed MAX-GAMES production system, not a claim that the specialist ICVs or cross-platform build and publishing pipeline are running. The [Institute charter](../09_USS_INSTITUTE.md) supplies research and simulation themes; it does not itself define this Games division or its roles. The [Games Lane taxonomy](max-games-lane.md) remains a proposed organization of game work.

The proposed Chief Game Architect coordinates direction and release readiness. The current [product factory contract](../07_MAX_ECOSYSTEM.md) requires a Governor decision before publication, and the [supervised ICV project path](../engineering/PROJECT_ORCHESTRATION.md) requires Governor review of each step and the completed project. Whether the Chief ICV should also have final release authority is awaiting the owner's clarification. Until then, retain the existing Governor approval and server-enforced permissions.

## Proposed specialist roles

| Layer | ICV | Proposed responsibility | Example outputs |
| --- | --- | --- | --- |
| Executive | Chief Game Architect | Product vision, portfolio, roadmap, technical direction and coordination; prepare release recommendations | Status, risk and readiness reports |
| Creative | Lorekeeper | Maintain approved canon, characters and world material | Lore and canon bibles, character bible, world atlas |
| Creative | Narrative Architect | Story, dialogue, quests and player choices | Narrative, dialogue trees, chapters and quest flow |
| Creative | Game Designer | Player experience, core loop, progression and balance | Game design documents, feature specs and balancing plans |
| Product | Mobile Designer | Touch-first phone and tablet flows | Mobile flows, game screens and navigation maps |
| Product | Web Designer | Browser and PWA experiences | Web flows, interfaces and cross-platform designs |
| Product | UI/UX Designer | Navigation, menus, HUD and accessibility | Wireframes, user journeys and screen maps |
| Technical | Flutter Architect | Proposed Flutter/Flame client and shared game logic | Application architecture, standards and component library |
| Technical | Backend Architect | Game accounts, profiles, leaderboards, analytics and notifications | Database and API designs, game services |
| Technical | QA Auditor | Tests, balance, defects and performance | QA reports and release audits |
| Growth | Monetization | Proposed subscriptions, unlocks, cosmetics and economies | Revenue models, pricing and economy reviews |
| Growth | Publisher | Prepare web and mobile store publication | Store listings, release notes and launch plans |

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:ed248a0a83ecd7c3300a25ef428140a8bbf40e573e8c4d046398f9c5080dc96f -->

The proposed lean V1 team comprises the Chief, Lorekeeper, Narrative Architect, Game Designer, UI/UX Designer, Flutter Architect, Backend Architect, QA Auditor and Publisher. Mobile Designer, Web Designer and Monetization are additional proposed roles. These descriptions do not register or activate ICVs, grant permissions or establish live services. No revenue or product-market fit is implied.

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:73c6bd9201f3848a526f03f180e09efcb10bad612be83d9205562b987ae8f03e -->

## Coordination and access

Max defines the direction and supervises the work. In the owner's architecture, ICVs are identity-coordinated virtualizations associated with his cognitive architecture. BEEMAX and Portal-OS1 are intended to help Max access and coordinate these specialist roles: BEEMAX provides the interaction and coordination surface, while Portal-OS1 provides the governed workflow, registry, permissions and audit infrastructure. ICV specialists contribute according to their assigned capabilities and approved scope.

The roles below are examples, not a closed catalog; additional specialists may be proposed as the ecosystem grows. A listed role is a planned capability, not evidence that an ICV is registered, has an executor, or can currently be invoked by Max or BEEMAX. Access to an implemented capability requires the appropriate registry entry, configured executor and authorization; assess each role against those requirements before presenting it as available.

## Expanded ten-layer organization

The following is the owner's proposed fuller operating organization. It complements the lean team above; names may map to shared capabilities rather than separate deployed ICVs. The release roles prepare and execute authorized work under the existing Governor gate, pending the authority decision.

<!-- /coderabbit-ai-generated:v1 -->

| Layer | Proposed specialists | Outputs |
| --- | --- | --- |
| 1. Executive control | ICV-Portfolio Director, ICV-Operations Director, ICV-Release Director | Portfolio plan, operations dashboard, release authorization preparation |
| 2. Product intake | ICV-Product Intake, ICV-Market Validator, ICV-Requirements Architect | Product brief, validation report, requirements package |
| 3. Product design | ICV-UX Architect, ICV-Mobile Architect, ICV-Web Architect | User flows, wireframes, navigation maps, responsive designs |
| 4. Technical architecture | ICV-Solution Architect, ICV-App Architect, ICV-Backend Architect | System, Flutter, Firebase and security architecture proposals |
| 5. Build | ICV-Flutter Builder, ICV-Frontend Builder, ICV-Backend Builder | iOS, Android and web builds and backend services |
| 6. Testing | ICV-Test Engineer, ICV-QA Auditor, ICV-Security Auditor, ICV-Performance Auditor | Test results and QA, security and performance audits |
| 7. Compliance | ICV-Apple Compliance, ICV-Google Compliance, ICV-Web Compliance | Reviewed platform submission and web compliance packages |
| 8. Deployment | ICV-iOS Deployment, ICV-Android Deployment, ICV-Web Deployment | IPA, AAB, web/PWA build and authorized deployment evidence |
| 9. Release operations | ICV-Release Manager, ICV-Store Manager, ICV-Monitoring Manager | Release notes, store listings and monitoring configuration |
| 10. Growth | ICV-Analytics, ICV-ASO, ICV-Monetization, ICV-LiveOps | Retention and funnel reports, revenue analysis and live operations plans |

The intended repeatable flow is idea → product intake → market validation → requirements → UX → architecture → client and backend builds → testing and security → compliance → authorized platform submissions and web deployment → monitoring and updates. A complete product requires separately verified iOS, Android and web artifacts and the relevant approvals. This organizational proposal does not change the existing factory state machine or establish implemented executors, platform compliance, deployments, analytics or commercial outcomes.

<!-- /coderabbit-ai-generated:v1 -->

## Proposed first product: Selene & The Wanderer

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:bd8c6cc035b002ab5db6dab0f7a241618e390f99d4fb995eab9c1b16f15e805e -->

The owner's proposed initial sequence is: lore concept → Lorekeeper → canon bible → Narrative Architect → interactive story design → Game Designer → gameplay loop → UI/UX Designer → screens and navigation → Flutter Architect → web, iOS and Android builds → QA audit → Publisher → approved store and web releases. The Chief coordinates and the Governor retains existing approvals pending the authority decision above. The [initial product brief](../products/selene-wanderer-brief.md) records known intent and the decisions needed before implementation.

<!-- /coderabbit-ai-generated:v1 -->

Selene, the Wanderer and Abysswalkers are names supplied in the proposal. Their approved story, characters, world, rights and gameplay details have not been established in this repository. Do not treat invented details or generated lore as approved canon; request existing material or develop a clearly labeled draft for owner review.

## Proposed ten-stage lifecycle

| Stage | Work | Expected output |
| --- | --- | --- |
| 1. Idea | Capture a concept and define scope and success measures | Product brief |
| 2. Requirements | Define stories, acceptance criteria, features and target platforms | Requirements package |
| 3. Architecture | Design client, data, identity, APIs and environments | Architecture and security design |
| 4. Build | Plan and implement modules, components and shared game logic | Versioned build and source |
| 5. Testing | Verify business rules, integrations, navigation and user flows | Test evidence and defects |
| 6. Compliance | Review platform privacy, account deletion, accessibility and applicable requirements | Reviewed compliance package |
| 7. Store packaging | Prepare screenshots, descriptions, metadata and web assets | Store package |
| 8. Submission | Prepare web deployment and platform review submissions | Submission evidence |
| 9. Release | Publish only after approval; monitor performance and failures | Release evidence |
| 10. Maintenance | Address defects, security, feedback and approved updates | Maintenance roadmap |

This is a planning model; it does not replace existing persisted factory statuses or imply store submission, policy compliance or publication. Map each stage to concrete, testable capabilities and preserve existing audit, review, rollback, access and evidence contracts.

## Platform and cost constraints

The proposed game client uses Flutter and Flame for mobile and web. That would be a separate client; retain the existing React/Vite Portal layout. The proposal also names Firebase Auth, Firestore, Storage, Cloud Functions, Analytics, Crashlytics and FCM. These are prospective integrations: the current platform uses Cloudflare Workers, D1 and existing identity contracts. Evaluate identity boundaries, data ownership, egress, portability, billing and security before adopting them; do not assume a Firebase service is configured.

The desired end state includes separately tested web, iOS and Android builds and the appropriate provider review. It is not achieved by a web prototype alone. Preserve the $0 development target, current two-Worker topology and no R2 for now; paid services, app-store accounts and increased limits require the owner's choice and cost review.
