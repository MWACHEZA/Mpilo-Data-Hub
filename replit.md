# Mpilo Central Hospital Staff Satisfaction Survey System

A digital system for collecting and analysing staff satisfaction survey responses at Mpilo Central Hospital. Staff submit anonymous surveys on any device; administrators log in to view results, scores, and analytics.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/survey-app run dev` — run the frontend (port 22596)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL`, `SESSION_SECRET`

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React 19, Vite 7, Tailwind CSS 4, Wouter, TanStack Query
- API: Express 5 + express-session
- DB: PostgreSQL + Drizzle ORM
- Auth: bcryptjs password hashing, express-session cookies
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — OpenAPI contract (source of truth)
- `lib/db/src/schema/` — Drizzle table definitions (departments, survey_responses, admins)
- `artifacts/api-server/src/routes/` — Express route handlers
- `artifacts/survey-app/src/pages/` — Frontend pages
- `artifacts/survey-app/src/pages/admin/` — Admin dashboard pages
- `artifacts/survey-app/src/components/admin/AdminLayout.tsx` — Admin sidebar layout

## Architecture decisions

- Contract-first: OpenAPI spec defined before any routes were written; codegen produces all React Query hooks and Zod validators
- Session-based admin auth: express-session + bcrypt; no JWT, no localStorage tokens
- Survey submission is public (no auth); all admin read routes check `session.adminId`
- Total score computed server-side as sum of 6 question scores (max 30)
- Departments are seeded from the database, not hardcoded in the frontend

## Product

- **Public survey form** (`/`): Staff select department, enter position, rate 6 statements (1–5), add optional comments
- **Thank you page** (`/thank-you`): Post-submission confirmation
- **Admin login** (`/admin/login`): Email + password authentication
- **Admin dashboard** (`/admin/dashboard`): Total responses, average score, per-question bars, department breakdown
- **Admin responses** (`/admin/responses`): Searchable/filterable list of all submissions
- **Admin analytics** (`/admin/analytics`): Horizontal bar charts per question and per department

## Default Admin Account

- Email: `admin@mpilo.gov.zw`
- Password: `Admin@Mpilo2026`
- Change this password immediately in production via a direct DB update.

## User preferences

- Hospital name: Mpilo Central Hospital
- Survey has exactly 6 statements rated 1–5 (Very Satisfied to Very Dissatisfied)
- Max total score = 30

## Gotchas

- Always run `pnpm --filter @workspace/api-spec run codegen` after changing `openapi.yaml`
- Always run `pnpm run typecheck:libs` after changing `lib/db/src/schema/` before typechecking artifacts
- Admin password hashing uses bcryptjs; generate new hashes in `artifacts/api-server/` directory
- Session cookies are `httpOnly` and `secure` in production

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
