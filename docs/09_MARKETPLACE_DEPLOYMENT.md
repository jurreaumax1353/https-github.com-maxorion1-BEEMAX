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

## Customer sign-in provider

The Marketplace Worker has a service binding named `CUSTOMER_IDENTITY` to the separate `customer-identity` Worker. It implements `/start` and `/exchange` using OpenID Connect authorization-code flow with PKCE (S256), validates the provider's RS256 ID-token signature, issuer, audience, expiry and nonce, and only accepts the configured Marketplace callback.

Before deploying, replace `OIDC_ISSUER` and `OIDC_CLIENT_ID` in `wrangler.customer-identity.toml` with your provider values. Register this exact callback URL with the provider:

`https://marketplace.maxjurrreau1350.workers.dev/account`

Set the client secret securely, deploy the identity Worker first, and then deploy the Marketplace Worker with its service binding:

```sh
npx wrangler secret put OIDC_CLIENT_SECRET --config wrangler.customer-identity.toml
npx wrangler deploy --config wrangler.customer-identity.toml
npm ci && npm run build:marketplace
npx wrangler deploy --config wrangler.marketplace.toml
```

The repository intentionally does not contain provider credentials. Sign-in remains unavailable until a real OIDC issuer, client ID and secret are configured. Do not deploy the placeholder issuer/client ID.

The Worker config sets `MARKETPLACE_ORIGIN` to `https://marketplace.maxjurrreau1350.workers.dev`. If Cloudflare displays a different workers.dev hostname, change this value in both Wrangler configs to that exact origin and redeploy. Keep API and storefront on the same origin for customer session cookies.

## Check before deploying

Confirm the selected Cloudflare account is `99960cd7f2ea8da54f2a37fa3d8beda3`. The Marketplace and Portal configs use the same D1 database ID (`485a8af4-9c9e-40ef-b6e5-1bafd21c328d`) so they share the production database. Do not create a replacement database or run demo seed data remotely. Provision `DOWNLOADS_SECRET` as a Wrangler secret, never as a plaintext config variable, and bind only trusted payment/download adapters.

The local validation commands, when available, are `npm run typecheck`, `npm test`, `npm run build:marketplace`, and `npx wrangler deploy --dry-run --config wrangler.marketplace.toml`. A successful build/deploy does not establish that production identity, payment, download, moderation, or publishing integrations are ready.
