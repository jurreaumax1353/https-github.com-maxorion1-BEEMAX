<!-- coderabbit-ai-generated:v1 -->

# Worker typecheck report

Baseline: revision `359c7da197c3c941b1658344b3f1d9a1110bdd74`, clean tree, Node 24.21.0 and npm 11.19.0. `npm run typecheck` failed with 27 Worker diagnostics; the other workspace typechecks passed.

| File | Count | Diagnostics | Category |
| --- | ---: | --- | --- |
| `src/bemax.ts` | 2 | TS2305, TS2339: missing `bemaxApi` export | Missing export / API drift |
| `src/bemax/context/assembler.ts` | 1 | TS2339: `maxItems` not present on both overload inputs | Contract drift |
| `src/bemax/index.ts` | 9 | TS2308: ambiguous memory, retrieval, embedding and tool exports | Conflicting exports |
| `src/bemax/providers/max-llm.ts` | 1 | TS2459: `RankedMemory` imported from a module that does not export it | Missing export |
| `src/bemax/tools/index.ts` | 1 | TS2308: conflicting `ToolSelector` exports | Conflicting exports |
| `src/icvs/runtime/feedback.ts` | 3 | TS2459, TS2305, TS2307: missing ICV and feedback types, missing module | Missing imports |
| `src/icvs/runtime/registry.ts` | 1 | TS2459: ICV type not exported | Missing export |
| `src/icvs/runtime/types.ts` | 2 | TS2303, TS2459: circular self-import and missing ICV type | Missing type |
| `src/mesh/transfers.ts` | 7 | TS2339, TS2304: missing ICV fields and transfer result type | Contract drift / missing import |

After remediation, `npm run typecheck` passed across all workspaces. The Worker uses `strict: true` already. Additional compiler options have not been enabled.

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:4b4e0580156dda97382975451977df9a9567b8f7dab486ad50e9ed845622cfee -->

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:5d8ec2df12ab16f64662a34e69eee361191173bcc56d9e9fcb45e73a7567b37a -->

The working tree now includes JWT staff sessions with refresh rotation and revocation, and a research runtime demonstration. The demonstration produces a labelled placeholder with no research findings; it records a review transition and must not be treated as production research. The runtime remains disabled in production by default and requires explicit enablement and a JWT session. Production configuration, release gates, and live execution still require separate verification. Existing opaque staff credentials remain accepted for compatibility.

<!-- /coderabbit-ai-generated:v1 -->

<!-- /coderabbit-ai-generated:v1 -->

A GitHub Actions typecheck job is provided. Repository branch protection and deployment gating must be configured and verified separately.
