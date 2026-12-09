---
applyTo: "apps/pages/src/pages/sports/**/*.{ts,tsx,css}"
---
- Sports Suite screens live in `apps/pages/src/pages/sports/` and are mounted through the existing React Router shell in `apps/pages/src/main.tsx` and `MainLayout`; do not create a parallel `features/sports/` tree or Portal shell.
- Keep `SportsPortalRouter.tsx` as the nested router with `NavLink`, `Route`, and `Routes`, relative child paths (`index`, `games`, `predictions`, `simulations`, `accuracy`, `mission-control`, and `*`), and default exports for each screen.
- Use the repository's existing same-origin Worker endpoints and hooks in `apps/pages/src/hooks/useSports.ts` (or its existing `useApi` pattern). Do not import nonexistent `services/sports-*` packages or invent API capabilities.
- Keep sports requests same-origin and preserve explicit loading, error, empty-catalog, and synthetic-baseline states. Guard async effects with abort signals or an active flag when using effects.
- Use the co-located `sports-portal.css` and `sports-portal__*` BEM classes for new sports-specific UI. Use `color-mix(in srgb, currentColor ...)` for theme-inheriting surfaces and `font-variant-numeric: tabular-nums` for numeric displays; do not introduce unverified framework classes or component-library imports.
- Existing screens currently reuse shared Portal primitives (`page-heading`, `panel`, `metrics`, `table-wrap`, `notice`, `badge`, and `button`). Preserve those styles and behavior while migrating markup incrementally to BEM; keep compatibility selectors in `sports-portal.css` until that migration is complete.
