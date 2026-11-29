# Marketplace deployment

The Marketplace storefront (`apps/marketplace`) and public API Worker (`apps/worker/src/marketplace-worker.ts`) deploy together as one Cloudflare Worker. Wrangler uploads the Vite build in `apps/marketplace/dist` as static assets; `/api/*` requests run through the Worker, and other paths use the SPA fallback. The Marketplace frontend calls the API on the same origin, so the standalone Pages project and `VITE_API_BASE` are not needed for this deployment.

## Cloudflare Workers Builds from GitHub

Connect this repository to a **Worker** deployment in the Cloudflare dashboard and configure:

- Root directory: `/`
- Build command: `npm ci && npm run build:marketplace`
- Deploy command: `npx wrangler deploy --config wrangler.marketplace.toml`
- Build variable `CLOUDFLARE_ACCOUNT_ID`: `99960cd7f2ea8da54f2a37fa3d8beda3` (the account ID is also set in the Wrangler config)
- Node.js: `22.12` or later

Use `wrangler.marketplace.toml` as the deployment config. The Worker name is `marketplace`, matching the Cloudflare Workers Build project. Do not select the Portal's `wrangler.toml`, and do not configure this as a Pages project. Commit/push changes to GitHub to trigger builds and deployments.

The Worker config sets `MARKETPLACE_ORIGIN` to `https://marketplace.maxgamesfactoryv3-1.workers.dev`. If Cloudflare displays a different workers.dev hostname, change this value to that exact origin and redeploy. Keep API and storefront on the same origin for customer session cookies.

## Check before deploying

Confirm the selected Cloudflare account is `99960cd7f2ea8da54f2a37fa3d8beda3`. The Marketplace and Portal configs use the same D1 database ID (`485a8af4-9c9e-40ef-b6e5-1bafd21c328d`) so they share the production database. Do not create a replacement database or run demo seed data remotely. Provision `DOWNLOADS_SECRET` as a Wrangler secret, never as a plaintext config variable, and bind only trusted payment/download adapters.

The local validation commands, when available, are `npm run typecheck`, `npm test`, `npm run build:marketplace`, and `npx wrangler deploy --dry-run --config wrangler.marketplace.toml`. A successful build/deploy does not establish that production identity, payment, download, moderation, or publishing integrations are ready.
