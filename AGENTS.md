# AGENTS.md

## Commands

- Requires Bun 1.2+.
- Install: `bun install`
- Run both apps: `bun run dev`
- Run one app: `bun run dev:backend` or `bun run dev:frontend`
- Build everything: `bun run build`
- Build backend: `bun run --cwd backend build`
- Build frontend: `bun run --cwd frontend build`
- Start production processes: `bun run start`
- Prisma: `bun run --cwd backend db:generate`, `db:migrate`, `db:deploy`, or `db:studio`
- Playwright E2E: install Chromium with `bun run test:e2e:install`; set `TEST_DATABASE_URL`, then run `bun run test:e2e`.
- No lint or unit/integration test script is currently configured.

## Architecture

- Bun workspaces: `backend/` is Express 5 + Better Auth + Prisma/PostgreSQL; `frontend/` is React 19 + React Router + Vite + Tailwind.
- Backend startup goes through `backend/src/index.ts` and `backend/src/app.ts`.
- Better Auth is mounted at `/api/auth/*`; `GET /health` is the backend health endpoint.
- Prisma schema: `backend/prisma/schema.prisma`; generated client: `backend/src/generated/prisma/`.
- Frontend entry: `frontend/src/main.tsx`; routing/auth guards: `frontend/src/App.tsx`; auth client: `frontend/src/lib/auth.ts`.

## Conventions

- Use Bun and update `bun.lock` for dependency changes.
- Backend imports use NodeNext `.js` suffixes. Generated Prisma code is read-only output.
- Load backend environment values from `backend/.env`; use `backend/.env.example`.
- Use `getFrontendOrigins()` for CORS/trusted origins. Keep `FRONTEND_ORIGIN(S)` and the frontend auth URL consistent.
- Frontend forms use react-hook-form + Zod 4. Reuse `frontend/src/components/ui/` and auth layout/form components.
- Use the `@/*` frontend alias for `frontend/src/*`.
- Keep UI copy consistent in Spanish unless the task specifies another language.

## Custom agents

- `Security-auditor`: repository security analysis and prioritized remediation for Node.js, React, TypeScript, Prisma, and PostgreSQL.
- `Frontend-testing`: Playwright end-to-end testing for React frontend behavior, navigation, forms, validation, and authentication flows.
- `Frontend-builder`: React 19 page and component implementation following TechNews routing, UI, form, auth, and theme patterns.
