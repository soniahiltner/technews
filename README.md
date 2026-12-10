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
- `DELIVERY_WEBHOOK_SECRET` (secreto para autenticar eventos operativos de rebotes/bajas)
- `DIGEST_TEMP_BOUNCE_RETRY_DELAY_MS` (reintento por rebote temporal en milisegundos; por defecto 24h)
- `DIGEST_SCHEDULER_TIMEZONE` (zona horaria del scheduler; por defecto `Europe/Madrid`)
- `DIGEST_DELIVERY_HOUR` (hora fija de envío en formato 0-23 de la zona configurada; por defecto `8`)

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

Feed personalizado:

- `GET /api/news-feed`
  - Requiere una sesión autenticada.
  - Devuelve hasta seis noticias recientes ordenadas según los intereses del usuario.
  - Incluye resumen en el idioma preferido, fuente, enlace original, fecha, categorías y voto actual.
- La homepage permite filtrar por categoría y marcar cada noticia como útil o no útil.
  - El feedback se persiste mediante `/api/news-votes/:newsItemId` y mejora futuras selecciones.

Eventos operativos de entrega (rebotes/bajas):

- `POST /api/delivery/webhooks`
  - Header requerido: `x-delivery-webhook-secret: <DELIVERY_WEBHOOK_SECRET>`
  - Body:
    ```json
    {
      "event": "temporaryBounce | permanentBounce | unsubscribe",
      "email": "user@example.com",
      "providerMessageId": "optional-provider-id",
      "occurredAt": "2026-12-09T12:00:00.000Z",
      "retryAfterMs": 86400000,
      "payload": {}
    }
    ```
- Enlace de baja operativa desde correo: `GET /api/delivery/actions/unsubscribe/:token`
- Reactivación autenticada: `POST /api/preferences/delivery/reactivate`

## Operaciones y despliegue

El backend expone `GET /health` con estado agregado de base de datos y colas.
La respuesta no incluye identificadores personales ni contenido de usuario.

Despliegue con migraciones:

```bash
bun run --cwd backend db:deploy
bun run build
bun run start
```

Rollback recomendado:

1. Detener el arranque de nuevas entregas.
2. Restaurar el backend al commit anterior conocido.
3. Restaurar el snapshot/backup de la base si una migración cambió datos persistentes.
4. No revertir manualmente una migración aplicada; documentar y crear una migración correctiva.
5. Reejecutar `/health` y probar login, preferencias y la cola antes de reactivar cron.

## Rendimiento frontend

Baseline medido en Chrome DevTools sobre `/login` con backend disponible:

- Desktop: LCP 522 ms, CLS 0.00.
- Móvil 390x844, Fast 3G y CPU 4x: LCP 3.62 s, CLS 0.00.
- En móvil, el 84.4% del LCP corresponde al retraso de renderizado; el TTFB es 566 ms.

Prioridades de optimización:

1. ✅ Pintar inmediatamente la estructura del login sin esperar a resolver la sesión. En la comprobación Fast 3G + CPU 4x, el LCP móvil pasó de 3.62 s a 3.39 s, manteniendo CLS 0.00.
2. ✅ Ejecutar y limitar la comprobación de `/health`: se lanza una sola vez en tiempo inactivo, con prioridad baja y timeout de 5 s. Chrome DevTools confirmó que la petición arranca después del LCP, fuera del camino crítico.
3. ✅ Reducir el CSS de bloqueo inicial: auth/shell queda en el CSS crítico y portada/preferencias se cargan con sus rutas lazy. El CSS inicial pasó de 6.31 a 4.29 KB gzip (-32%); DevTools confirmó que `/login` solo solicita ese stylesheet.
4. ✅ Reducir el bundle inicial mediante carga más granular: TanStack Query se mueve al shell protegido, el login conserva un shell crítico y carga su formulario por ruta. El chunk inicial pasó de 591.27 a 380.83 KB (-35.6%) y ya no activa el aviso de Vite de 500 KB. En Fast 3G + CPU 4x, el LCP medido quedó en 3.51 s con CLS 0.00.

## Frontend UI theme

El frontend usa tokens de tema en `frontend/src/styles.css` para light/dark.
Modo por defecto: `dark` (con toggle en la home).
