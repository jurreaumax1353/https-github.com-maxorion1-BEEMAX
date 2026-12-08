# MAX Institute overview

**Status:** This is a product and governance orientation, read together with the detailed [Institute and Unified Simulation Substrate contracts](09_USS_INSTITUTE.md). It does not assert legal incorporation, external accreditation, adopted policy, staffed councils, or completed research.

## Mission and role

MAX Institute is the research and knowledge authority within the wider MAX system. Its intended work is to formulate questions, develop methods, preserve evidence and provenance, steward standards and protocols, and make uncertainty and review status visible. Its virtual-first operating model supports research without presuming physical facilities or capital-intensive infrastructure.

The Institute is not the application runtime, a general-purpose AI service, or an automatic truth authority. Research claims remain claims until supported by methods and evidence; a registry entry or simulation run alone does not establish scientific validity.

## Research scope

The Institute's broad research themes include identity and continuity, simulation architecture, governance, complexity and emergence, computational systems, and planetary/ecosystem models. **MAX-SPORTS** is a domain research area within this scope: sports questions can be studied through transparent datasets, validated methods, simulation and careful uncertainty reporting. Any health or injury research requires appropriate expertise, safeguards and a clear boundary from clinical advice.

Research quality should be assessed through:

- clear question, scope and intended use;
- traceable sources, data rights, collection time and version;
- reproducible method and model version;
- explicit assumptions, limitations, confidence and uncertainty range;
- independent or appropriately scoped review;
- correction, revision and historical lineage;
- responsible publication, privacy and retention practices.

## Operating model

```text
Research question
  → proposal with sources and uncertainty
  → method / protocol / model specification
  → governed execution or analysis
  → review and decision with reasons
  → publication, course, standard or product handoff
  → monitoring, revision and preserved history
```

The applicable review and approval path depends on the record type and adopted policy. A proposal is not an approval; a review is not an endorsement; an approval is not proof of correctness. Decisions should identify the exact record version and preserve dissent, limitations and reasons where appropriate.

## Relationship to the MAX system

- **UMBRELLA** sets the parent architectural scope and intended inheritance; its Constitution is currently a draft.
- **MAX-ECOSYSTEM** is the broader delivery and participation layer. Institute evidence can inform ecosystem products, but handoff requires separate product, safety and release review.
- **MAX-UNIVERSITY** is the intended educational arm. Courses and certifications require explicit content and governance; their names do not establish accreditation.
- **MAX-SPORTS** is a domain portfolio. Sports research and Sports Suite product implementation are distinct activities.
- **Portal-OS1** supplies operating surfaces and existing API boundaries; it is not a substitute for research review.
- **USS** provides shared-reality registries and related contracts described in `09_USS_INSTITUTE.md`; domain-specific learned models are not created merely by registering a model category.
- **ICVS** supports explicit governance and execution controls; it should not be treated as autonomous approval or unrestricted authority.

## Existing technical foundation and limits

The detailed contract documents Institute authorities, registries, versioned records, references, review decisions, lineage, event replay, simulations and provider operations. Its stated boundaries include staff-authenticated private APIs, Governor-only writes, immutable D1 snapshots and explicit provider health states. These interfaces require the configured runtime, policies, credentials and provider adapters described in the contract.

The documented initial executable simulation is a deterministic compound-growth scenario. A `sports` model type or other category label does not mean that a sports prediction, calibrated forecast, season simulation or injury model is implemented. New models need versioned executable code and acceptance fixtures, source/rights documentation, reproducibility evidence and uncertainty definitions.

Registry hashes support consistency checks and audit reconstruction; they are not external signatures or proof against a database administrator. Provider configuration flags are not health evidence. Simulations must not accept client-computed outputs as execution evidence. Production deployment, backups, retention, alerting and real provider validation remain separate readiness requirements.

## MAX-SPORTS research expectations

Sports-facing research and products should:

1. document the permitted source and terms for every dataset/feed;
2. keep raw observations distinct from derived features and model outputs;
3. pin the source snapshot, model version and parameters used for each forecast;
4. report calibration evidence when available and use `null`/unavailable when it is not;
5. state outcome horizon, sample limits, missing-data behavior and known bias;
6. distinguish descriptive analysis from prediction and recommendation;
7. require appropriate human review for high-impact decisions;
8. protect personal and sensitive data with minimization, access controls and retention limits;
9. preserve replay and correction history without silently rewriting prior outputs.

## Next steps

- Review and adopt Institute charter, policy and council rules through the actual governed process; do not populate records with invented findings or membership.
- Formalise MAX-SPORTS questions and standards before declaring production sports models.
- Define the Institute-to-Ecosystem handoff: review evidence, product owner, permitted claims, user disclosures and rollback route.
- Validate technical capabilities against the detailed contract and current deployed configuration before describing them as live.

See the [UMBRELLA overview](UMBRELLA_OVERVIEW.md) for the parent architecture and the [ecosystem update](MAX_ECOSYSTEM_UPDATE.md) for product delivery boundaries.
