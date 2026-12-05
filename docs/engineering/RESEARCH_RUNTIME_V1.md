<!-- coderabbit-ai-generated:v1 -->

# Research runtime v1

The research executor is a demonstration: it stores an empty, labelled result and performs no web search or research. Automatic completion records a review transition describing that limitation. Manually submitted results remain in review until a Governor records a review note. Neither output is approved for production use by the automatic demonstration check.

## Execution

An explicit research command in BEEMAX creates a queued workflow, resolves `research-icv`, creates and accepts an assignment, and starts the demonstration. Mission Control can start an existing queued research workflow and displays the assignment, result, and runtime events. Resolution and assignment are coordinated by the client; if the tab closes before execution starts, an operator must resume the queued workflow. This is not a durable scheduler for the entire workflow.

The existing workflow states remain authoritative. Resolution and assignment are recorded as runtime events rather than new workflow statuses. For workflow IDs that collide with the legacy action routes, use `/api/runtime/workflows/{workflowId}/resolve` and `/api/runtime/workflows/{workflowId}/complete`. The requested `/api/workflows/{workflowId}/...` forms remain available for other IDs.

## Data and recovery

D1 migrations 0026–0030 add session, capability, execution, result, event, and idempotency records. Existing `icv_assignments` and `workflow_results` are the write stores; `runtime_assignments`, `runtime_results`, and `runtime_events` are read views. Guards prevent multiple active research assignments and result insertion without a claimed execution. Result creation and the related state transitions are committed together.

The executor retries transient result persistence with 5, 15, 30, and 60 second minimum delays, up to five attempts. The Worker cron runs once per minute, so retries may occur later than those minimums. The client retries resolver and assignment requests up to three attempts using the same idempotency key; these retries are not durable if the client closes. Exhausted execution retries record failure and a security alert. Rollback scripts refuse to discard persisted runtime or session records; archive or migrate data deliberately before rollback.

`apps/worker/d1/runtime-icv-seed.sql` is an optional idempotent seed for four administrative ICV records. It activates the research record only when creating it, leaves the other three inactive, and does not overwrite existing lifecycle states. These are registry declarations, not live health checks.

## Staff sessions and release

Configure `STAFF_JWT_SECRET` as a Worker secret using at least 32 bytes of cryptographically random material. Do not put it in source control. Login exchanges an existing configured staff access credential for a short-lived JWT and a refresh token. Refresh tokens rotate, and reuse with a different idempotency key revokes the user's sessions and raises an alert. Refresh replay responses are encrypted at rest and expire with the old refresh token. Legacy opaque staff credentials remain accepted for existing clients; they are independent of JWT session revocation.

Production research runtime mutations require both a JWT staff session and `RESEARCH_RUNTIME_ENABLED=true`. The flag is absent by default. Do not enable production execution until the release checklist, security review, migrations, rollback plan, and relevant provider requirements are verified. No research source service is connected by this demonstration.

## Validation

Run `npm run typecheck`, `npm run build`, `npm test`, `npm run openapi:lint`, `npm run openapi:test-rules`, `npm run openapi:runtime`, and `npm run test:e2e` in a prepared local test environment. The standalone OpenAPI 3.0 bundle is generated at `dist/openapi/runtime-v1.yaml`. Playwright uses synthetic local data and requires Chromium plus the local D1 migrations.
