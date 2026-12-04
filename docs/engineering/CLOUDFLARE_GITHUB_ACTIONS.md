<!-- coderabbit-ai-generated:v1 -->

# Cloudflare GitHub Actions

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:4c3492e6da30a5913ad297a13ec5e7cdcfd2b3a2737b9baa4814940e36f2c9f7 -->

The `Cloudflare build, test and deploy` workflow runs on every push, pull request, and manual dispatch. It checks types, builds both applications, runs the repository tests, validates OpenAPI, performs a Worker dry run, and runs the synthetic Playwright tests. A separate job runs the D1 migration rollback and reapplication tests on an isolated local database. Both jobs must pass before production deployment. The production deployment job is limited to pushes or manual runs on `main` and uses the exact Portal assets built by the checks job. Local rollback tests do not verify a production backup or rollback.

<!-- /coderabbit-ai-generated:v1 -->

## Configure GitHub

1. Create a GitHub environment named `production`. Add required reviewers and branch restrictions if your organization uses them.
2. Add `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` as secrets in that environment. The token needs access to deploy the configured Worker and apply migrations to its configured D1 database. Keep its value out of the repository and build logs.
<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:f7558f151514e6ea1cbae32cf6ef18af6e2a0f7884a3cf3f50b2874c461cb4ee -->

3. Verify [the production release checklist](../PRODUCTION_CI_RELEASE_GATE.md) for the exact main commit. Check every item except the production migration application, which the deployment command performs immediately before deploying the Worker. Operational checks, including backups, production migration and rollback readiness, required secrets, branch protections, and incident procedures, cannot be established by the local test suite. Set the environment variable `PORTAL_RELEASE_APPROVED_SHA` to that commit's full 40-character SHA only after these checks pass.

<!-- /coderabbit-ai-generated:v1 -->
4. The deploy job fails closed when the variable is missing or does not match the run's commit. It also rejects a run if `main` has advanced. After setting the variable, rerun the deployment job or manually run the workflow on `main`. Update the variable for each new commit.

The deploy command applies pending migrations to the remote D1 database before deploying the Worker. Verify backups and the rollback procedure before approving a release. GitHub's production environment can add protections, but the exact-commit release variable is required even when no environment reviewer is configured.

## Avoid duplicate production deploys

The existing Cloudflare Workers Builds configuration has deployed `main` independently of GitHub Actions. Disable its automatic production deploy, or otherwise ensure it cannot deploy independently, before relying on this workflow as the release gate. Two deployment systems can race, and a Cloudflare Builds deploy would bypass the checks in this GitHub Actions workflow. This repository change does not modify the Cloudflare dashboard configuration.

The Playwright tests run against local synthetic D1 data and the labelled demonstration executor. Their success does not establish live research execution, verify a production migration, or complete the manual release checklist.
