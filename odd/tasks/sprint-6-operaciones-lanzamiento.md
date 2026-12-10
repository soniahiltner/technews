# Sprint 6 - Operaciones y lanzamiento
Objective: cerrar observabilidad operativa, E2E y preparación reproducible de despliegue para el MVP.
Branch: sprint6-phase3-operations
Delivery strategy: ask-on-risk

## Specs

S1. `/health` debe seguir respondiendo correctamente y debe exponer el estado de base de datos y contadores operativos mínimos.
S2. La observabilidad debe incluir digest planificados, enviados, reintentados, fallidos y trabajos fallidos, sin exponer datos personales.
S3. Las pruebas E2E deben cubrir registro/login, preferencias, entrega bloqueada por pausa/baja y eliminación solicitada.
S4. El despliegue de producción debe aplicar migraciones Prisma antes de iniciar el backend.
S5. El despliegue debe declarar variables necesarias y un procedimiento verificable de rollback.
S6. El cierre debe ejecutar backend unit, backend build, frontend unit/build y E2E aplicable con base de datos dedicada.

## Tasks

- T1 | S1-S2 | inline | done | GREEN: backend 45 tests + live health snapshot
- T2 | S3 | inline | done | GREEN: Playwright 8/8 including account lifecycle
- T3 | S4-S5-S6 | inline | done | GREEN: Render migration predeploy, README rollback, backend/frontend/build suites

## Log

L1. "entonces seguimos ahora con la fase 3?"
L2. Alcance confirmado: observabilidad operativa, E2E, migraciones y preparación de despliegue/rollback. No se publica ni despliega automáticamente.
L3. Risk: delivery/environment, migration and no test would catch a deployment regression.
L4. `/health` devolvió base de datos OK y contadores agregados de cola/digests sin datos personales.
L5. Playwright pasó 8/8 contra la base dedicada `technews_test`, con el backend en puerto 3001 y CORS de Playwright.
L6. Corrección posterior a revisión: `/health` añadió contador agregado de reintentos.
L7. El lifecycle E2E pasó con registro, onboarding, pausa, reactivación y eliminación.
L8. Render declara `VITE_BACKEND_URL` como variable de build del frontend.
