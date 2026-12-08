# MAX Institute command plane: BEMAX, ICVS and Portal-OS1

Status: target architecture and first operational milestone; not a production certification.

## Purpose

This document records the owner's clarified institutional model and translates it into an incremental, testable command-plane design. The goal is for the MAX Institute Governor to direct authorized work across the ecosystem through Portal-OS1, with BEEMAX/BEMAX and ICVs connected through visible, governed workflows. It does not claim that every named domain or ICV is implemented or operational.

## Institutional model

The owner-provided model positions MAX Institute as the umbrella institution, with commercial and intelligence capabilities as distinct engines:

```text
MAX-INSTITUTE
├── BEMAX — business, economics, markets, ventures and commercialisation
├── ICVS — intelligence, cognition, verification and systems analysis
├── Research
├── Publications
├── Technology
└── Operations
```

Portal-OS1 is the operator's control surface across these areas, not a substitute for their services or authority. ICVs are bounded, assigned execution capabilities within governed workflows; an ICV registration is not evidence that an agent is running, trustworthy, or authorized for every action.

### Naming and migration boundary

The existing repository uses **BEEMAX** for strategic intelligence and chat, **BEMAX** in several code and product names, **ICVS** for governance/execution controls, and **ICV** for identity concepts and registered workers. The owner's clarified model gives **BEMAX** an economic/venture meaning and **ICVS** an intelligence/verification meaning. Those meanings conflict with some existing names and descriptions.

Until an explicit migration is approved:

- Preserve existing route names, APIs, database identifiers, and deployed bindings.
- Treat the institutional meanings above as the target vocabulary, not as proof that an existing component already has that function.
- Do not silently rename BEEMAX chat, ICV registry records, or ICVS governance code. A later migration must define compatibility aliases, data/API migration, UI labels, and rollback.
- Use the exact expansion of ICV and ICVS as specified by the owner; do not infer expansions from legacy names.

## Command and authority flow

```text
Governor intent
   ↓
Portal-OS1 identity, scope, status and approvals
   ↓
BEEMAX/BEMAX: classify the request and propose a bounded plan
   ↓
ICVS: policy, evidence, validation and workflow controls
   ↓
ICV registry/capability resolver: select only eligible workers
   ↓
ICV execution through an authorized adapter
   ↓
Durable workflow events, result provenance and Mission Control
```

The layers are complementary, not autonomous peers with unrestricted authority:

- **MAX Institute** owns institutional policy, research standards, and human governance.
- **BEMAX** organizes commercial and economic objectives. It may propose business actions; it must not claim market outcomes or create financial commitments without explicit, separately authorized integrations.
- **ICVS** coordinates intelligence, cognition, verification, and systems analysis, and enforces the applicable policy and evidence requirements.
- **ICV** denotes a registered identity/capability or bounded worker, depending on the specific existing contract. Its permissions are scoped; its outputs require provenance and, where required, review.
- **Portal-OS1** authenticates the operator, presents available controls, collects approvals, and shows actual execution state. The browser is not the authorization boundary.

## Repository baseline and limits

The repository already has substantial pieces of this path:

- `apps/worker/src/routes/bemax-console.ts` serves authenticated BEEMAX chat, owner-scoped memory and a narrow allowlisted MAX-SIM tool.
- `apps/worker/src/routes/ecosystem-routing.ts` classifies only a narrow request shape; its own contract says it does not start workflows or authorize actions.
- `apps/worker/src/routes/icv-registry.ts` supports Governor-only registration and lifecycle administration. The schema explicitly says registration does not establish a running or certified ICV.
- `apps/worker/src/routes/projects.ts` persists bounded project plans, resolves capability targets, checks active ICV registrations and configured executors, and starts governed work subject to deployment gates.
- `apps/worker/src/routes/research-runtime.ts` implements a research-specific workflow with assignment, execution, evidence/result, and recovery paths. Demonstration mode is not real research.
- Portal Mission Control and workflow history provide a basis for observing execution, but presence of a screen, registry row, or API response is not proof of end-to-end availability.

The current command surface is not yet a unified, system-wide command plane. In particular, request classification and actual execution are separate paths; ICV discovery is not general live health; available execution is capability-specific; external adapters and production bindings may be absent; and the owner's BEMAX/ICVS institutional semantics are not consistently reflected by existing names.

## First operational milestone

Ship one secure, observable vertical slice before broadening domain coverage:

1. A Governor submits an ecosystem goal through the existing BEEMAX interface.
2. The server validates identity, size, correlation/idempotency data, supported domain, and command kind.
3. The server returns a structured proposal identifying its intent, evidence needs, required capability/ICV, policy checks, execution mode, and any human approval required. Natural-language model output alone never authorizes execution.
4. The Governor explicitly confirms the proposal.
5. The server revalidates permission, policy, ICV activation, adapter configuration, and execution-mode gates; it then hands the request to an existing supported workflow API rather than a new parallel executor.
6. Portal-OS1 links the returned durable workflow/project ID and displays actual status, events, results, provenance, execution mode, and blockers from the backend.
7. Pause/cancel/retry and review actions use existing audited state transitions and appropriate authorization. A retry or timeout must not create duplicate work.

The first supported command should use an existing, fully testable workflow (research only when its configured source and mode support it; otherwise a clearly labelled local demonstration or a queued, non-executing project). Keep unsupported domains as explicit `not available` or `proposal only` states. Do not mark the whole MAX ecosystem operational from a successful chat response or workflow enqueue.

## Acceptance criteria

The milestone is ready for local integration only when automated tests show that:

- Unauthenticated, Read Only, and non-Governor actors cannot create or execute a privileged ecosystem command.
- A proposal cannot execute merely because the model, client, or caller says it is approved; the server enforces the actual approval and authorization state.
- Unknown domains, unregistered/inactive ICVs, missing executors, unconfigured research sources, and disabled production modes fail closed with actionable status and no false success.
- Idempotency and correlation identifiers survive retries and are linked to durable workflow history.
- Every accepted, rejected, started, blocked, failed, reviewed, and completed transition has actor, timestamp, reason/status, and lineage sufficient for Mission Control.
- The UI labels queued, demonstration, research, and production execution truthfully and can reopen the exact workflow result.
- Existing API contracts and legacy routes remain compatible.

Production readiness additionally requires deployment verification of credentials, D1 migrations, active adapters, recovery, monitoring, audit retention/export, backup/restore, and an approved release. No repository-only change can truthfully confer full operational control over unimplemented domains or external systems.

## Delivery sequence

1. **Vocabulary and contracts:** agree on BEMAX vs BEEMAX and the exact ICV/ICVS meanings; publish canonical command, policy, capability, status, and evidence schemas while preserving current API compatibility.
2. **Command proposal and confirmation:** route a bounded set of intents to structured proposals and explicit Governor approval; do not allow arbitrary model-generated tools.
3. **Workflow bridge:** connect the confirmed proposal to existing project/research runtime, retaining idempotency, durable events, recovery, and truthful execution modes.
4. **Control and visibility:** expose workflow status, ICV eligibility/health evidence, approval and audit history, and governed pause/cancel/review actions in Mission Control.
5. **Capability expansion:** enable each additional MAX domain only after its adapter, policy, test suite, operator controls, and production evidence meet the same gate.

## Evidence references

- [MAX ecosystem tracker](max-ecosystem-tracker.md)
- [Implementation gap analysis](implementation-gap-analysis.md)
- [Research ICV contract](RESEARCH_ICV_CONTRACT.md)
- [MAX-SPORTS implementation architecture](max-sports-implementation.md)
- [BEEMAX model direction](beemax-foundation-model.md)
