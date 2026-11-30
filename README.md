# TechNews Monorepo

Monorepo con dos apps:

- `backend/` — Node.js + Express + TypeScript
- `frontend/` — React + TypeScript (Vite, Tailwind CSS + shadcn/ui)

## Requisitos

- Bun 1.2+.

## Inicio rápido

```bash
bun install
cp backend/.env.example backend/.env
bun run dev
```

Configura `DATABASE_URL` en `backend/.env` con la conexión a PostgreSQL.
Para autenticación también define:

- `BETTER_AUTH_URL` (local: `http://localhost:3001`)
- `BETTER_AUTH_SECRET` (mínimo 32 caracteres)
- `FRONTEND_ORIGIN` (local: `http://localhost:5173`, necesario para cookies de sesión en CORS)
- `FRONTEND_ORIGINS` (opcional, separados por coma, por ejemplo `http://localhost:5173,http://localhost:5174`)

## Scripts

```bash
bun run dev
bun run build
bun run start
```

Configuración local de Playwright:

```bash
bun run test:e2e:install
TEST_DATABASE_URL="postgresql://postgres:postgres@localhost:5432/technews_test?schema=public" bun run test:e2e
```

Playwright usa únicamente Chromium y sirve el frontend con Vite Preview en `127.0.0.1:4173`. Inicia el backend por separado con `TEST_DATABASE_URL` antes de ejecutar las pruebas.

Comandos de base de datos:

```bash
bun run --cwd backend db:generate
bun run --cwd backend db:migrate
bun run --cwd backend db:deploy
bun run --cwd backend db:studio
```

Para generar las tablas mínimas de Better Auth en Prisma (sin aplicar en DB):

```bash
bunx --cwd backend auth@latest generate --output prisma/schema.prisma --yes
bunx --cwd backend prisma migrate diff --from-empty --to-schema prisma/schema.prisma --script > backend/prisma/migrations/0001_add_better_auth/migration.sql
```

Verificación del servidor auth:

```bash
GET /api/auth/ok
```

## Frontend UI theme

El frontend usa tokens de tema en `frontend/src/styles.css` para light/dark.
Modo por defecto: `dark` (con toggle en la home).
