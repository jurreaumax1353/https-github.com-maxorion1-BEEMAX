<!-- coderabbit-ai-generated:v1 -->

# MAX-SIM product blueprint

## Purpose and status

This is a proposed product and commercialization path for MAX-SIM. It is not a revenue forecast or evidence of market demand, product valuation, scientific validity or production readiness. The owner confirmed that identity, sports and other models can share MAX-SIM. Identity terminology and transition rules still need definition and evaluation; see the [identity integration proposal](../architecture/max-sim-identity-proposal.md).

## First product: decision scenarios

**Initial audience hypothesis:** founders and operators who want to compare two possible courses of action under assumptions they choose.

**User outcome:** enter two options and explicit assumptions, run a reproducible comparison, and inspect how the results depend on those assumptions. The software should identify scenario outputs as modeled results; it must not claim to predict a person's behavior or guarantee a business outcome.

The existing [what-if model](../../apps/pages/src/components/max-sim/scenario-lab.ts) compares two supplied success chances using a seed and a bounded number of trials. Its [lab](../../apps/pages/src/components/max-sim/ScenarioLab.tsx) runs in the browser without saving results. It is a local prototype, not a validated decision product. The local BEEMAX entry and recorded-scenario reader are separate paths; production deployment is unverified.

## MVP workflow

1. A user enters a scenario title, two option labels, their assumed success chances, trial count and seed.
2. MAX-SIM validates inputs, runs the selected model and shows the outcomes alongside assumptions and model version. Equal inputs and version must replay the same result.
3. The user can adjust assumptions, rerun and compare outcomes. Explain the model's scope and limits in the result.
4. An authenticated owner can save and reopen their own scenarios and results once durable storage and owner isolation are implemented and tested. Existing browser-only runs are not saved.
5. BEEMAX can open the tool and explain a result when its available integration is verified. A suggested action requires the existing permissions and approval policy.

**Exit evidence:** a user completes the workflow; persisted data survives restart; owner isolation and deletion are tested; replay, invalid input, failure and accessibility checks pass; the interface identifies assumptions and uncertainty. No numerical identity state or prediction is inferred from this model.

## Identity and ecosystem integration

The first decision model is one use of the shared engine. The proposed identity model requires separately defined fields, invariants, explicit transitions, provenance and evaluation. Use synthetic examples until owner access, consent, retention and deletion are defined for personal data. Other models, including sports, retain their existing contracts.

Portal-OS provides the staff interface and governance; MAX-SIM executes a chosen model; BEEMAX can coordinate or explain authorized work; MAX-GAMES and MAX-SPORTS may consume compatible simulation outputs; and the Marketplace can showcase eligible products. A Marketplace listing must not reveal private operational or identity data.

## Commercial paths to evaluate

| Path | Candidate offering | Evidence needed before charging |
| --- | --- | --- |
| Software | Scenario comparison product or licensed API | User demand, reliable execution, account isolation, support and pricing research |
| Decision framework | Workshops or consulting materials | Clear method, customer interviews, deliverables and rights |
| Learning | Courses and simulation exercises | Curriculum, instructional quality, rights and learner feedback |
| World-building | Games, stories and media using MAX concepts | Original or licensed assets, production pipeline and audience feedback |
| Identity model | Owner-directed identity scenarios | Defined model, privacy controls, independent evaluation and useful outcomes |

Subscription, enterprise licensing, course sales and services are options to test. Proposed price ranges, revenue targets and valuations are hypotheses; they do not establish what customers will pay or what the project is worth.

## Marketplace and release gates

Start with a reviewed product page and a free demonstration. For a paid offer, verify customer identity, publisher authority, payment settlement, entitlement, delivery, refunds and recovery before enabling purchases. The existing [Wardrobe payment guard](WARDROBE_PAYMENT_GUARD.md) remains in force; the digital Marketplace's synthetic payment tests do not verify a real provider.

Keep the existing Portal and Marketplace Worker topology, no R2 for now, and the owner's $0 development target. Check provider allowances and account-wide costs before live use; paid services or increased limits require the owner's choice.

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:84566311a57ca1ef651ad2f82221547ddfe9d2a616ea5733220231e19ed206f4 -->

## Compute capacity

The owner describes a supercomputer-scale architecture as a long-term concept. The current [simulation engine](../../max-core/simulation/engine.ts) advances a local model synchronously; this does not establish distributed execution, measured parallel throughput or equivalence to a supercomputer. Any future compute claim requires a defined workload, actual infrastructure, measurements and independent evaluation.

## First evidence to collect

<!-- /coderabbit-ai-generated:v1 -->

- Observe whether prospective users can describe a decision, set assumptions and understand the result; record consented feedback without storing private details unnecessarily.
- Measure completion and repeat use with a clearly defined, privacy-respecting method once telemetry exists.
- Test willingness to pay before selecting a price. Do not treat modeled outcomes, demo usage or hypothetical valuation multiples as revenue.
- Choose the first game-engine experience separately in the [ecosystem roadmap](../architecture/max-sovereign-roadmap.md); the product blueprint does not replace MAX-GAMES, MAX-SPORTS or the Marketplace vision.
