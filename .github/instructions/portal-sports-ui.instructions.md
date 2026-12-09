---
applyTo: "apps/pages/src/pages/sports/**/*.tsx,apps/pages/src/main.tsx"
---
- Sports Suite pages live under `apps/pages/src/pages/sports/` and must use the existing React Router shell in `apps/pages/src/main.tsx` and `MainLayout` rather than adding a second Portal shell.
- Reuse the repository's verified global UI primitives and CSS (`page-heading`, `eyebrow`, `panel`, `metrics`, `metric`, `table-wrap`, `notice`, `badge`, and `button`); define new styles in the adjacent sports portal stylesheet only when needed.
- Use existing hooks from `apps/pages/src/hooks/useSports.ts` and the same-origin Worker API. Do not invent feature directories, design tokens, component packages, or API capabilities.
- Keep sports data states explicit: loading, errors, empty catalog, and synthetic baseline/non-calibrated data must be visible and accessible.
