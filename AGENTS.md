# AGENTS.md

## Commands

- Requires Bun 1.2+.
- Install: `bun install`
- Run both apps: `bun run dev`
- Run one app: `bun run dev:backend` or `bun run dev:frontend`
- Build everything: `bun run build`
- Build backend: `bun run --cwd backend build`
- Build frontend: `bun run --cwd frontend build`
- Run frontend unit tests: `bun run --cwd frontend test:unit`
- Run backend unit tests: `bun run --cwd backend test`
- Start production processes: `bun run start`
- Prisma: `bun run --cwd backend db:generate`, `db:migrate`, `db:deploy`, or `db:studio`
- Backend tests: `bun run --cwd backend test`
- Playwright E2E: install Chromium with `bun run test:e2e:install`; set `TEST_DATABASE_URL`, then run `bun run test:e2e`.
- No lint or backend integration test script is currently configured.

## Architecture

- Bun workspaces: `backend/` is Express 5 + Better Auth + Prisma/PostgreSQL; `frontend/` is React 19 + React Router + Vite + Tailwind.
- Backend startup goes through `backend/src/index.ts` and `backend/src/app.ts`.
- Better Auth is mounted at `/api/auth/*`; `GET /health` is the backend health endpoint.
- Prisma schema: `backend/prisma/schema.prisma`; generated client: `backend/src/generated/prisma/`.
- Frontend entry: `frontend/src/main.tsx`; routing/auth guards: `frontend/src/App.tsx`; auth client: `frontend/src/lib/auth.ts`.
- Backend preferences are split by responsibility: `routes/` only declares HTTP routes, `controllers/preferences/` owns request handling and Prisma work, `middleware/` owns session and error handling.
- News ingestion adapters live in `backend/src/adapters/news/`; each adapter implements `NewsSourceAdapter`, returns normalized items, and has no database writes.
- Persist normalized news through `NewsIngestionService`; the service owns ingestion runs and `NewsItem` upserts, while adapters remain database-free.
- News summary enrichment lives in `backend/src/enrichment/`; provider failures persist fallback summaries and never fail the ingestion run.
- Delivery jobs live in PostgreSQL and use `DigestDeliveryWorker` plus `DigestEmailProvider`; retries are bounded and provider failures update job/attempt state.
- The digest scheduler uses node-cron in `backend/src/index.ts`; it creates due Digest/DigestNewsItem records and queues worker jobs without overlapping executions.
- Email templates live in `backend/src/lib/email/`; digest HTML/text builders are pure functions and must not send or persist anything.
- Frontend server state uses TanStack Query; onboarding and profile share the same onboarding query key.
- Frontend HTTP calls for onboarding use the shared Axios instance in `frontend/src/lib/api.ts` and `frontend/src/services/`.

## Conventions

- Use Bun and update `bun.lock` for dependency changes.
- Backend imports use NodeNext `.js` suffixes. Generated Prisma code is read-only output.
- Load backend environment values from `backend/.env`; use `backend/.env.example`.
- Use `getFrontendOrigins()` for CORS/trusted origins. Keep `FRONTEND_ORIGIN(S)` and the frontend auth URL consistent.
- Frontend forms use react-hook-form + Zod 4. Reuse `frontend/src/components/ui/` and auth layout/form components.
- Keep Zod schemas in `frontend/src/schemas/` and `backend/src/schemas/`; infer shared data types from Zod instead of maintaining parallel manual types.
- Use Zod `.parse()` for request/response boundaries. Express 5 async handlers forward Zod and other errors to the middleware chain in `backend/src/app.ts`.
- The global backend error middleware handles Zod errors as `400`, `HttpError` by status, 404 responses, and unexpected errors as `500`.
- Shared authenticated user access belongs in `backend/src/middleware/require-session.ts`; controllers must not duplicate `getAuthenticatedUserId` or session checks.
- Axios uses the shared `frontend/src/lib/api.ts` instance with `withCredentials`. TanStack Query owns server-state caching and mutations; local form state remains local to the component or hook.
- Category names and descriptions are translated through i18n keys derived from the stable category `slug`; keep backend strings as a fallback for unknown slugs.
- Use the `@/*` frontend alias for `frontend/src/*`.
- Keep UI copy consistent in Spanish unless the task specifies another language.

## Custom agents

- `Security-auditor`: repository security analysis and prioritized remediation for Node.js, React, TypeScript, Prisma, and PostgreSQL.
- `Frontend-testing`: Playwright end-to-end testing for React frontend behavior, navigation, forms, validation, and authentication flows.
- `Frontend-builder`: React 19 page and component implementation following TechNews routing, UI, form, auth, and theme patterns.
