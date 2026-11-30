# TechNews repository guide

## Commands

- Package manager: Bun 1.2+; install dependencies with `bun install`.
- Start both apps: `bun run dev`.
- Start one app: `bun run dev:backend` or `bun run dev:frontend`.
- Build the full repository: `bun run build`.
- Build or serve individual apps:
  - Backend: `bun run --cwd backend build`
  - Frontend: `bun run --cwd frontend build`
  - Frontend preview: `bun run --cwd frontend start`
- Production startup: `bun run start`; individual apps use `bun run start:backend` and `bun run start:frontend`.
- Database:
  - Generate Prisma Client: `bun run --cwd backend db:generate`
  - Create/apply local migrations: `bun run --cwd backend db:migrate`
  - Apply committed migrations: `bun run --cwd backend db:deploy`
  - Open Prisma Studio: `bun run --cwd backend db:studio`
- Playwright E2E configuration:
  - Install Chromium: `bun run test:e2e:install`
  - Run E2E suite: set `TEST_DATABASE_URL` and run `bun run test:e2e`
  - Open Playwright UI: set `TEST_DATABASE_URL` and run `bun run test:e2e:ui`
  - Playwright currently targets only Chromium, and Vite preview runs on `127.0.0.1:4173`
- No lint, formatter, or unit/integration scripts are configured yet.

## Architecture

- This is a Bun workspace monorepo with two packages: `backend/` and `frontend/`.
- `backend/` is Express 5 plus Better Auth and Prisma. Its runtime entry is `backend/src/index.ts`; it mounts the Express app from `backend/src/app.ts`.
- Better Auth is mounted at `/api/auth/*` by `toNodeHandler(auth)`. Backend health is exposed at `GET /health`.
- Prisma uses PostgreSQL through `@prisma/adapter-pg`. The schema is `backend/prisma/schema.prisma`; the generated client is written to `backend/src/generated/prisma/` and must not be edited manually.
- `frontend/` is React 19, React Router, Vite, Tailwind CSS, and shadcn-style Radix primitives.
- `frontend/src/main.tsx` owns the router and theme providers. `frontend/src/App.tsx` owns route-level authentication and redirects unauthenticated users to `/login`.
- The frontend calls the backend from `frontend/src/lib/auth.ts`; authentication state is shared through `authClient.useSession()`.

## Repository conventions

- Use Bun for installation and scripts; keep dependency changes in the relevant package manifest and update `bun.lock`.
- Backend TypeScript uses NodeNext and strict shared compiler settings from `tsconfig.base.json`. Relative backend imports use explicit `.js` suffixes because generated runtime output uses NodeNext.
- Backend configuration reads environment variables from `backend/.env`; use `backend/.env.example` as the local template. Required runtime values include `DATABASE_URL`, `BETTER_AUTH_URL`, `BETTER_AUTH_SECRET`, and frontend origin settings.
- CORS and Better Auth both use `getFrontendOrigins()` from `backend/src/lib/frontend-origins.ts`. Add accepted local or deployed origins through `FRONTEND_ORIGINS` or `FRONTEND_ORIGIN`; do not duplicate origin parsing elsewhere.
- Do not regenerate or manually modify `backend/src/generated/prisma/`. Change `backend/prisma/schema.prisma`, then run Prisma generation/migrations.
- Frontend imports may use the `@/*` alias, which resolves to `frontend/src/*`.
- Forms use `react-hook-form` with `zodResolver` and Zod 4 schemas. Keep schemas near the page/component that owns the form, and preserve the existing `noValidate`/manual error rendering pattern.
- Reuse the components in `frontend/src/components/ui/` and the auth-specific layout/form components instead of introducing parallel primitives.
- The frontend normally displays Spanish copy; add `ui` strings in neutral, consistent Spanish unless a specific change explicitly targets a different language.
- Backend URL defaults are local (`localhost:3001`) and frontend URL defaults are `localhost:5173`/`localhost:5174`. Update both client and CORS configuration together when changing ports or deployment URLs.
- Authentication pages should check backend health and disable submissions when the backend is down, following `useBackendHealth()` and the existing auth pages.
