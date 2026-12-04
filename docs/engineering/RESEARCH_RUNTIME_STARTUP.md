<!-- coderabbit-ai-generated:v1 -->

# Durable research startup

A Governor can request execution by creating a research workflow with `autoExecute: true`, or start an existing queued research workflow through `POST /api/runtime/workflows/{workflowId}/start` with an `Idempotency-Key`. Ordinary workflow creation continues to queue without starting execution.

The workflow and startup job are committed together when `autoExecute` is requested. The Worker processes resolution, assignment, acceptance and execution; its scheduled trigger recovers pending jobs and expired startup leases. The processing stages use a lease token and recheck authorization. In production, a live Governor session and `RESEARCH_RUNTIME_ENABLED=true` are required. Session expiry, revocation, or removal of the Governor's configured identity prevents further startup stages. An execution already claimed is governed by the separate execution lease and recovery mechanism.

The research ICV must be active before assignment. If it is inactive or archived, startup fails, records an event and audit, and leaves the workflow queued. An operator can correct the registration and request startup again. The browser's existing Governor action may register or activate the ICV before submitting an explicit request; the recovery Worker does not activate it.

The selected execution mode is recorded in the startup job and survives recovery. The default remains the labelled demonstration. Source-based execution requires the separately configured [research source service](RESEARCH_SOURCE_SERVICE.md), and its results require Governor review before workflow completion. A scheduled Worker can run later than its minimum retry delay.

The repository's MAX-CORE recovery policy keeps restored kernel ICVs stopped until an operator starts them. This research job resumes work from a previously authorized request; it does not restart a MAX-CORE ICV.

Local tests exercise synthetic workflows, leases, sessions and source data. Before production use, complete the release gate, verify the Cloudflare configuration, drain existing executions before migration 0032, and validate the actual source service and recovery behavior. Local tests do not prove production readiness.
