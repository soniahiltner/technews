# TechNews Monorepo

Monorepo con dos apps:

- `backend/` — Node.js + Express + TypeScript
- `frontend/` — React + TypeScript (Vite)

## Requisitos

- Bun 1.2+.

## Inicio rápido

```bash
bun install
cp backend/.env.example backend/.env
bun run dev
```

Configura `DATABASE_URL` en `backend/.env` con la conexión a PostgreSQL.

## Scripts

```bash
bun run dev
bun run build
bun run start
```

Comandos de base de datos:

```bash
bun run --cwd backend db:generate
bun run --cwd backend db:migrate
bun run --cwd backend db:deploy
bun run --cwd backend db:studio
```
