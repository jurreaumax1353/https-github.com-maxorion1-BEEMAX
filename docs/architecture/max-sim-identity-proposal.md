<!-- coderabbit-ai-generated:v1 -->

# MAX-SIM identity model integration proposal

## Status

This document maps the owner's proposed identity-physics concepts into the existing MAX ecosystem. It is a design proposal, not an implemented identity model, validated theory, or claim that the system mirrors a person or predicts their decisions. The meaning, measurement and transition rules for the proposed concepts are not yet specified.

## Architecture

```text
Owner-provided context and objectives
              ↓
MAX-IDENTITY / MAX-SIGNATURE — proposed identity context and invariants
              ↓
MAX-PHYSICS / MAX-MATH / MAX-QUANTUM — proposed definitions and rules
              ↓
MAX-SIM — run an explicitly selected, versioned model
              ↓
Portal-OS and BEEMAX — present assumptions, outputs and evidence
              ↓
Governor — review any proposed action
```

MAX-OS-1 is the owner's proposed personal operating-system layer; Portal-OS is the existing interface and governance surface. Umbrella governance applies across the flow. Named MAX layers in this diagram are target roles; their presence does not establish working services or integrations.

The proposed identity state may include curvature, signature, modal lane, quantumn state, envelope and syntropy gradient. Their types, meaning, permitted sources, units and update rules require definition. The expression `c(t+1) = F(c(t), O)` is a proposed model form; neither `c` nor `F` is implemented or empirically established by this document. “Quantumn” is an owner-proposed term; this proposal does not assert a quantum-computing implementation.

The existing [identity context contract](../bemax/README.md) treats Identity Curvature Vector as versioned context and requires independent validation before a numerical representation. This is distinct from an ICV specialist worker and must not be silently redefined.

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:05b1c4b93744ae6483d76dba1f1738f9af03fd512185772e9c079c302bceeeb8 -->

## Scope decision

The owner confirmed that MAX-SIM will support the proposed identity model alongside sports and other simulation models. Preserve the reusable [MAX-CORE simulation contract](../../max-core/docs/Simulation.md), the [sports runtime](../../max-core/docs/RuntimeSlice.md), and their existing consumers.

Identity simulation is a planned model within this shared engine. Its terminology, inputs, invariants and transition rules still need a precise specification and evaluation.

<!-- /coderabbit-ai-generated:v1 -->

## Candidate implementation sequence

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:6496bc86efd29d3a43b656ff32dc7f00cd64e17d6671fdf362dc8bac01d5012b -->

1. Define a small, synthetic identity scenario: fields, valid inputs, invariants, transition rules, model version and assumptions. Leave unknown properties unknown; do not invent measurements of a person's identity.
2. Use the existing deterministic simulation primitives to execute and replay that specified model. Report the supplied inputs, rule version and outputs; reproducibility demonstrates consistency, not accuracy about a person.
3. Define owner access, consent, retention and deletion before using personal data. Keep private identity context out of the public Marketplace and preserve existing access boundaries.
4. Connect the model to BEEMAX and Portal-OS only after its rules and authorization are defined. Any real-world action remains subject to existing policy and Governor approval; simulation output alone grants no authority.
5. Evaluate claims against agreed evidence and independent tests before calling the model predictive, scientifically validated or representative of real behavior.

<!-- /coderabbit-ai-generated:v1 -->

A first validation would use synthetic data to check input validation, state transitions, deterministic replay, ownership and authorization. No new provider, paid resource, production deployment or personal-data collection is enabled by this proposal.
