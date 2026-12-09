# Sprint 6 - Rebotes y bajas operativas
Objective: implementar la fase 2 (HU-28): rebotes permanentes/temporales y bajas operativas con bloqueo inmediato.
Branch: sprint5-delivery-votes
Delivery strategy: ask-on-risk

## Specs

S1. El sistema debe registrar eventos de entrega (rebote temporal, rebote permanente, baja operativa, reactivación) con trazabilidad mínima.
S2. Un rebote permanente bloquea de inmediato nuevos digests para el usuario.
S3. Un rebote temporal bloquea de forma temporal y reintenta según una política configurable sin eliminar cuenta ni preferencias.
S4. La baja operativa desde enlace de correo se registra y bloquea inmediatamente nuevos digests hasta reactivación explícita.
S5. El planificador y el worker deben respetar estos estados de entrega, además de las reglas existentes.
S6. El correo digest debe incluir enlace seguro para baja operativa.
S7. Debe existir una vía autenticada para reactivar el envío tras una baja operativa.
S8. La fase debe documentarse y validarse con pruebas backend aplicables.

## Tasks

- T1 | S1-S2-S3 | inline | done | GREEN: migration 0013 + service guards + backend tests
- T2 | S4-S5-S6-S7 | inline | done | GREEN: webhook/auth action routes + digest unsubscribe link + reactivation endpoint
- T3 | S8 | inline | done | GREEN: backend 43 tests (focused run) + backend build

## Log

L1. "bien. podemos pasar a la fase 2."
L2. Alcance confirmado: implementar solo fase 2 (HU-28), manteniendo fase 1 de eliminación sin regresiones.
L3. Se añadió estado operativo por usuario (`emailDeliveryStatus`) y bitácora (`email_delivery_event`) para rebotes y bajas.
L4. El planificador/worker bloquean entrega cuando el estado es `permanentBounced` o `unsubscribed`, y temporalmente por `temporaryBounced` hasta `emailDeliveryRetryAfter`.
L5. El digest incluye enlace seguro de baja (`/api/delivery/actions/unsubscribe/:token`) y la reactivación se hace por endpoint autenticado (`/api/preferences/delivery/reactivate`).
