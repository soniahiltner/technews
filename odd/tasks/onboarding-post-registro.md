# Onboarding posterior al registro

Objective: Implementar el backend del flujo obligatorio que guarda intereses, categoría principal, idioma y estado de finalización.
Branch: working branch
Delivery: local implementation; no publish
Test runner: `bun run --cwd backend build`

## Specs

S1. Un usuario puede consultar el estado y las preferencias necesarias para el onboarding.
S2. El sistema acepta entre 3 y 5 categorías distintas y activas.
S3. La selección incluye exactamente una categoría principal dentro de las categorías elegidas.
S4. El idioma solo puede ser `es` o `en`.
S5. El guardado reemplaza los intereses existentes y actualiza el idioma en una transacción.
S6. Solo se marca el onboarding como completo tras un guardado válido.
S7. Un usuario autenticado solo puede modificar sus propias preferencias.
S8. HU-07 y HU-08 permanecen fuera del alcance.

## Tasks

T1. Add `onboardingCompletedAt` to User and create migration | S6 | inline | done | GREEN: migration 0005 deployed; nullable timestamp verified
T2. Add authenticated onboarding state endpoint and category catalog | S1-S7 | inline | done | GREEN: backend build passed; unauthenticated GET returned 401
T3. Add transactional onboarding preference update endpoint | S2-S7 | inline | done | GREEN: backend build passed; validation and `$transaction` implementation verified

## Log

L1. "ahora empezaremos a implementarlo. Mi idea es comenzar primero por el backend"
L2. Backend scope: state field, GET onboarding preferences, and atomic PUT replacement.
L3. Existing interest frequency remains daily for newly created relations; onboarding does not configure HU-12.
L4. Migration 0005 added the nullable onboardingCompletedAt column.
L5. Verification: Prisma generate passed, migration deploy passed, backend build passed, PostgreSQL column verified, and unauthenticated onboarding GET returned 401.
T4. Add `/onboarding`, shared preferences form and protected routing | S1-S7 | inline | done | GREEN: full build passed; 25 frontend unit tests passed
T5. Apply `daily`, `weekly`, or `monthly` frequency to onboarding interests | S5 | inline | done | GREEN: backend validation/persistence added; full build passed
L6. Added a dedicated `/onboarding` page, shared PreferencesForm, useOnboardingPreferences hook, profile reuse, and protected-layout onboarding guard.
L7. Added daily/weekly/monthly to onboarding GET/PUT and applied the selected frequency to every selected UserInterest.
L8. Verification: `bun run build` passed and `bun run --cwd frontend test:unit` passed 25/25 tests.
