<!-- coderabbit-ai-generated:v1 -->

# Project ICV executor service

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:bd394a4af68e96384230322876cd041240b33a535b45cd80a5c94f7135278519 -->

`wrangler.project-icv.toml` defines a private service Worker for the analysis, writing and review ICVs. It accepts only active project assignments with a current lease and reviewed dependency results. It routes inference through the provider router, pins one configured provider for each operation and returns a labelled draft for Governor review. Model output is not a tool action, a verified fact or a publication approval.

The service is disabled by default. After model approval and production release checks, an administrator must apply migration 0035, configure the same D1 database, the approved `BEEMAX_REASONING_MODEL`, the existing free-neuron and zero-billing settings, and the Workers AI account and API token as secrets. Enable `PROJECT_ICV_EXECUTOR_ENABLED=true` on the executor and bind the deployed service as `PROJECT_ICV_EXECUTOR` on the Portal. Portal project execution separately requires `PROJECT_ORCHESTRATION_ENABLED=true` and a valid Governor session. Do not expose the executor on a public route. No flag or production binding is enabled by this change.

Workers AI is the default. Selecting another adapter requires `PROJECT_ICV_PROVIDER_ID`, `PROJECT_ICV_MODEL`, a configured and healthy provider and gateway, `PROJECT_ICV_ALLOW_BILLABLE_PROVIDER=true`, and a positive `BEEMAX_MAX_BILLED_USD` no lower than that provider's budget. These settings require explicit operator approval; zero billing blocks other providers. The trusted adapter must enforce reservations and deduplicate charges, and the provider account must enforce its own spending limit. The router does not guarantee an aggregate hard spending cap. Provider selection and model are part of the operation fingerprint. The executor never falls back to a different provider after a failed call.

The existing neuron reservation is a local budget control; the Cloudflare account must also enforce the appropriate free-plan or account-wide billing limit. The executor never chooses a model or rate dynamically from task text. Reviewed input and model output remain untrusted; the executor has no tool or deployment permissions and every result requires review.



<!-- /coderabbit-ai-generated:v1 -->Each step has a durable operation record and an idempotency key. Concurrent calls share the stored result. If a provider call or storage outcome is uncertain, the operation is fenced and future calls fail closed rather than repeat a potentially billed call. This prevents duplicate inference but requires operator reconciliation or a new project for that step; automatic recovery of an uncertain operation is not implemented. A cancelled call may already have reached the provider. Migration rollback refuses to discard operation records.

Synthetic integration tests exercise the service, neuron accounting and project review path. They do not verify a live model call, model quality, account billing, distributed recovery, or production deployment.
