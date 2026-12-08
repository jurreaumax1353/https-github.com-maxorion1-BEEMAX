<!-- coderabbit-ai-generated:v1 -->

# Workflow contract prototype

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:8bb41aef8556f42f64c2df47df991066ba1729b6dca93a715b7ad73808a5877e -->

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:e323e865b7e38257638e8f49af5d0c896b43ea720e98b8960d9c0adaf48c411b -->

The workflow engine provides an in-memory store for tests and a D1-backed store used by the Governor workflow API and Mission Control. D1 triggers record state transitions with the associated state write. See the [workflow API](../../contracts/workflows.api.json). The research runtime can execute a labelled demonstration that performs no research; workflow state alone is not evidence of research.

<!-- /coderabbit-ai-generated:v1 -->

<!-- /coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:4938c7f4840a93971132323eefdbf8a67aab3186da06522401a31fdb8c24a256 -->

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:f7672806657a5f94a9e500414416517aa1daec3ae5b88653cf2d5e11a522d3e7 -->

New workflows start in `draft`. They move through `queued`, `running`, `review`, `completed` and optionally `archived`, with the failure, retry and cancellation paths in `state-machine.ts`. A direct `draft` to `running` transition is rejected. Completed and cancelled records can only be archived; archived records are immutable. The engine copies inputs and outputs, rejects duplicate IDs and uses revisions to detect conflicting updates.

<!-- /coderabbit-ai-generated:v1 -->

<!-- /coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:7c3d86214676a0afebd56c4054a360ba9a46a27cc36535108631383e9023463f -->

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:4ea1ccb7394b00e91064d3b60419bef93adee650735359a6ce6bdd34a43ba6c0 -->

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:88bbd1075e2a40df49ba52f2597e162d1607dde3b57070057bcf57e35e3a9d2d -->

The D1 adapter rejects duplicate creation and stale revisions. The workflow and research runtime APIs expose queueing, cancellation, archive, failed requeue, and supervised demonstration execution. Cursor pagination requires a dedicated `WORKFLOW_CURSOR_SIGNING_KEY` Worker secret of at least 32 bytes; page-based pagination does not. JWT sessions and revocation require a configured signing secret. Production research execution remains disabled by default and requires release-gate verification. Registry entries are not permission grants or evidence of ICV availability.

<!-- /coderabbit-ai-generated:v1 -->

<!-- /coderabbit-ai-generated:v1 -->

<!-- /coderabbit-ai-generated:v1 -->
