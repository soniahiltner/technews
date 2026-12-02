# HU-06 — Configurar idioma

Objective: persistir el idioma preferido de cada usuario y aplicarlo a la interfaz.
Branch: working branch
Delivery: local implementation; no publish
Test runner: `bun run --cwd frontend test:unit`

## Specs

S1. El usuario puede elegir español o inglés.
S2. El idioma inicial predeterminado es español.
S3. El idioma se persiste en el usuario autenticado.
S4. El usuario puede cambiar el idioma desde su perfil.
S5. La interfaz cambia al idioma seleccionado.
S6. Se rechazan valores distintos de `es` y `en`.
S7. HU-07 y HU-08 permanecen fuera del alcance.

## Tasks

T1. Add `PreferredLanguage` and `preferredLanguage` to the Prisma User model, migrate and seed the default | S2-S3-S6 | inline | done | GREEN: migration 0004 applied; PostgreSQL enum verified
T2. Add authenticated language preference GET/PUT API | S3-S6 | inline | done | GREEN: migration 0004 and backend build passed
T3. Configure i18n and add the profile language selector | S1-S4-S5 | inline | done | GREEN: frontend unit suite passed
T4. Add initial setup language selection and focused tests | S1-S2-S5 | inline | done | GREEN: 23 frontend tests passed

## Log

L1. "la siguiente historia ... es la HU-06" and approved plan to implement HU-06 only; "no. mejor déjalas fuera."
L2. The implementation will use `es` and `en`, default `es`, and keep the preference in `User`, outside `UserInterest`.
L3. Implemented migration 0004, authenticated GET/PUT language endpoints, i18n resources, profile selector, and post-registration setup route.
L4. Verification: frontend build passed, backend build passed, migration deploy passed, PostgreSQL enum verified, and 23 frontend unit tests passed.
