<!-- coderabbit-ai-generated:v1 -->

# MAX ecosystem: vision and implementation tracker

Snapshot: 2026-12-05. This is a planning and evidence document, not a production certification. Repository baseline: `49c4340ebd112e6340e243a9dcf87d65e47b11f6` plus the uncommitted local changes described below. A feature present in this checkout or a passing synthetic test does not establish deployment, live provider availability, security approval or commercial readiness. Update each row when evidence changes.

## Grand aim

UNIVERSE-MAX contains the envisioned MAX architecture. The shared platform connects MAX-CORE, Portal-OS, BEEMAX, ICVs and governance; architectural modules such as MAX-IDENTITY, MAX-KNOWLEDGE, MAX-SIM, MAX-PHYSICS, MAX-MATH, MAX-REALITY and MAX-VIRTUAL can serve multiple domains. MAX-SPORTS, MAX-GAMES, MAX-MEDIA and the Marketplace provide domain experiences. MAX-INTERNET and eventually MAX-TELECOMMUNICATIONS are the intended access, knowledge-exchange and transport layers. Governance and human authority apply across the stack.

These modules describe intended capabilities, not demonstrated scientific theories or proof that the named systems are active. The [architecture authority](../PORTAL_OS1_ARCHITECTURE_AUTHORITY.md), existing security, ownership, audit and API contracts continue to govern implementation.

## Current priorities and constraints

1. Complete and harden the shared platform: authentication, registry, governance, durable events, workflow recovery and evidence-backed module discovery.
2. Make BEEMAX usable across Portal-OS, then connect Research, Analysis, Writer and Review ICVs with reviewed inputs, real sources and recovery. Improve the chat experience in a separate milestone.
3. Build a verified Marketplace revenue path in parallel: product publication, customer identity, verified payment, entitlement and delivery; then seller intake, moderation and payout.
4. Connect reusable knowledge, identity, memory, tracking and MAX-SIM capabilities; bring them into MAX-SPORTS and MAX-GAMES with truthful data and model labels.
5. Extend MAX-INTERNET, further MAX modules and domain products as their specifications, users and dependencies are ready. Research and evaluate a project-controlled BEEMAX model when permitted data, compute and funding are available.

Keep the existing Portal and Marketplace Worker deployments as the default topology. Use no R2 for now. Keep development and provider usage at a $0 target, with paid services or increased limits only after the owner explicitly chooses them. Free allowances and account-wide billing are not guaranteed by application quotas; verify Cloudflare, Exa and payment-provider account settings before live usage. Keep production deployment on `main` through the existing release controls. Do not put secrets in source, chat, tests or tracker entries.

## Status vocabulary

- **Partial:** some relevant code exists; the complete acceptance criteria or production verification are outstanding.
- **Local prototype:** work exists in the current checkout and has only local or synthetic evidence.
- **Planned:** target not established by the inspected implementation.
- **Production unverified:** actual deployment, bindings, security, data and operating conditions were not verified.

Registration declares a module; it does not establish that its service is running or healthy. Do not infer completion from an API, a green build or a status label alone.

## Universe-MAX Alpha backlog

The IDs and scope below track the requested MVP. API names and types are proposals: inspect and preserve existing interfaces, consumers and authorization rules before changing them.

| ID | Work | Status and next evidence |
| --- | --- | --- |
| PORTAL-001 | Authentication: JWT, refresh, registration and sessions | Partial. Staff sessions, refresh and revocation exist; verify customer registration, isolation and production configuration. |
| PORTAL-002 | Module registration, discovery and heartbeat | Partial. The [module catalog](../bemax/governor-rollout.md) declares modules; authenticated registration and measured live health remain to verify or build. |
| PORTAL-003 | Durable event bus, audit and replay | Partial. [In-memory event bus](../../max-core/events/EventBus.ts) and workflow events exist; durable cross-module pub/sub, recovery and replay remain. |
| PORTAL-004 | Mission Control registry, metrics, health and events | Partial. Dashboard and workflow views exist; connect verified observations and the missing event streams. |
| IDENTITY-001 | Identity create, update, delete and search | Partial. Identity and access primitives exist; verify lifecycle APIs, ownership, retention and deletion semantics. |
| IDENTITY-002 | Governor, Operator, Collaborator, ICV and Agent roles | Partial. Staff roles exist; define and enforce remaining identities and permissions end to end. |
| IDENTITY-003 | Capabilities, skills, permissions and goals | Partial. ICV capabilities and role mappings exist; unify contracts and verify access boundaries. |
| MEMORY-001 | Store, retrieve, update and archive memory | Partial. Owner-scoped BEEMAX memory exists; verify all lifecycle and retention operations. |
| MEMORY-002 | Tags, embeddings, search and similarity | Partial. Retrieval and embedding code exists; validate provider configuration, isolation, indexing and relevance. |
| MEMORY-003 | Canonical archive and versions | Planned. Define approved canonical promotion, versioning, retention and durable access. |
| KNOWLEDGE-001 | Knowledge graph nodes, links, traversal and search | Partial. Memory graph and owner-scoped search exist; prove governed knowledge workflows and traversal. |
| KNOWLEDGE-002 | Ontology and taxonomy | Partial. MAX-CORE ontology primitives exist; define shared types and migration rules. |
| KNOWLEDGE-003 | Confidence, sources and evidence | Partial. Research citation and provenance fields exist; verify sources and distinguish claims from facts. |
| TRACKER-001 | Track entities, objectives and progress | Partial. Workflow and project state is persisted; define common tracking across modules. |
| TRACKER-002 | KPIs, metrics and trends | Partial. Telemetry and dashboards exist; validate provenance, coverage and operator usefulness. |
| VIEW-001 | Observe events, signals and patterns | Planned. Define input contracts and an evidence-backed first observation capability. |
| VIEW-002 | Trends and anomalies | Planned. Define data, evaluation and uncertainty before claiming detection. |
| SIM-001 | Scenario assumptions, variables and graph | Local prototype. Recorded scenario viewer and browser what-if inputs exist; generalized saved scenario builder remains. |
| SIM-002 | Execute scenarios, outcomes and reports | Local prototype. MAX-CORE supports deterministic replay and the local what-if lab runs in-browser; durable governed runs and reports remain. |
| BEEMAX-001 | Objective and module routing | Partial. Intent routing and workflow commands exist; connect authorized module execution and report availability accurately. |
| BEEMAX-002 | Decompose goals, assign and track | Partial. Explicit project graphs and reviewed steps exist; arbitrary goal decomposition and real executor verification remain. |
| BEEMAX-003 | Knowledge, context and inference | Partial. Provider routing, memory and context exist; validate source grounding, quality and production providers. |
| ICV-001 | Registry, discovery and roles | Partial. D1 registry and capability resolver exist; verify production registration and service availability. |
| ICV-002 | Identity, memory, knowledge and mission runtime | Local prototype. Leases, retries and supervised workflows are tested locally; production sources, bindings and recovery remain unverified. |
| ICV-003 | Research, Gameplay, Render, Math and Tracker ICVs | Partial. Research and project executor paths exist locally; define, implement and verify the domain ICVs. |
| GOV-001 | User, ICV and module permissions | Partial. Staff access and Governor review exist; verify all service and customer boundaries. |
| GOV-002 | Policies, constraints and audit | Partial. Policy and audit mechanisms exist; prove enforcement and retained evidence across modules. |

## Commercial and experience milestones

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:38a419f50fcf461e7083d37dfe01c3fce81a24c1de80e3962eecaad239591f7a -->

| Area | Status | Next evidence |
| --- | --- | --- |
| Marketplace revenue | Partial; production unverified | Verify customer identity, approved publication, payment settlement, entitlements, delivery and refunds before a real sale. |
| Wardrobe checkout | Partial; payment integrity blocker | The checkout needs verified settlement and tests before paid use. |
| Seller submissions and MAX-ART | Partial; disabled by default | [Intake](../engineering/MARKETPLACE_SELLER_INTAKE.md) and review exist; seller onboarding, moderation, publication and payouts require connection and verification. No R2 now. |
| BEEMAX chat | Partial | Improve conversation navigation, streaming and attachments while preserving action authorization and review. |
| MAX-SPORTS / MAX-GAMES | Local prototype | Sports replay and local what-if UI use synthetic data. Build a validated domain scenario and interactive experience; real footage and tracking require suitable rights and sources. |
| MAX-INTERNET | Partial | Verify retrieval and provenance, then develop an owned search index and data-exchange contracts. Exa search snippets do not meet the stricter research evidence contract. |
| MAX-TELECOMMUNICATIONS | Planned | Define partner, connectivity and operating requirements after software use and demand justify the work. |
| BEEMAX model | Prototype | [Training and evaluation direction](beemax-foundation-model.md) exists; approved data, compute, evaluated weights and hosting remain. |

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:75aeba5f588382405e0740ceed62609d53146f19d89f9c907d008d1877ef1e03 -->

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:99c52c2e4fdaebf3cf3361ad77c3bc6a1f2e1ea2811d213f5749ed4220d2dc35 -->

The local [Wardrobe checkout](../../apps/worker/src/wardrobe-checkout.ts) blocks nonzero orders, and migration 0037 guards the database against unverified paid writes. These changes are not deployed. A provider-verified settlement flow and tests are still required before paid Wardrobe checkout can be enabled; historical orders have not been verified.

<!-- /coderabbit-ai-generated:v1 -->

<!-- /coderabbit-ai-generated:v1 -->

<!-- /coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:89fec7959233e0e35b811cf9953c58f9a93ce59d24347a527a40deb58ab6cf0a -->

MAX-PHYSICS, MAX-MATH, MAX-REALITY, MAX-VIRTUAL, MAX-VIEW, MAX-RENDER, MAX-MEMORY, MAX-IDENTITY, MAX-KNOWLEDGE, MAX-GOVERNANCE, MAX-QUANTUM, MAX-BRUTEFORCE, HIEL, MAX-SIGNATURE, MAX-ROSETTA, MAX-SPACE, MAX-OPERATORS, MAX-TRACKER and TOEWK remain part of the architecture vision. Other proposed areas include MAX-COSMOLOGY, MAX-CONSCIOUSNESS, MAX-TIME, MAX-FOUNDATION and MAX-PRIVATE, with room for future domains. Their names, declarations or examples do not establish that the full intended services exist; specify capabilities and evidence for each before scheduling implementation.

<!-- /coderabbit-ai-generated:v1 -->

## Local evidence and production gates

- Prior local validation ran 371 application/integration tests and 57 MAX-CORE tests; browser tests covered the MAX-SIM lab, sports demo and BEEMAX navigation. These are synthetic/local results and must be reassessed after relevant changes.
- The local research source, reader quota, project executor and MAX-SIM lab are uncommitted changes in this checkout. The embedded research and project execution paths are disabled by default and have not been verified with live providers.
- A local 100-workflow run was a labelled research demonstration, not 100 real-source production workflows.
<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:99917e4b9d33fcfb3152cdf30135dd724205c31d6b25c614e9600e70d742fd61 -->

- For real research, verify source access, timestamps, permitted use, cost and the [Governor review contract](../engineering/RESEARCH_SOURCE_SERVICE.md). A result must not be treated as verified solely because a model produced it.
- Local Mission Control now identifies an unconfigured research source or invalid mode before starting and distinguishes a new run's mode from its recorded mode. A configured binding is not evidence that the source, account cost controls or production release gates have been verified.
- The New York Gaming Commission's [sports wagering page](https://gaming.ny.gov/sports-wagering) is a possible source, but its publication or update date was not verified during the December 5, 2026 inspection. It cannot yet be used as evidence that the existing 30-day regulatory freshness rule is satisfied. Live research and the queued production workflow remain unverified.

<!-- /coderabbit-ai-generated:v1 -->
- Before production promotion, verify identity boundaries, security review, migrations and backup/restore, monitoring, release approval, provider configuration, account cost controls and end-to-end operation. Local tests and `/health` alone do not prove these conditions.

## Maintaining this tracker

For each change, update the relevant ID with its implemented scope, test commands and outcomes, commit or working-tree state, deployment evidence, remaining risks and next acceptance check. Preserve existing user requirements and compatibility; explicitly document any approved change to an older contract. No calendar deadline or completion percentage is implied by these entries.
