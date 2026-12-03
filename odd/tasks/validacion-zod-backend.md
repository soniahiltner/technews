# Backend Zod validation for preferences

Objective: Replace manual preference validation in language and onboarding controllers with shared Zod schemas.
Branch: working branch
Delivery: local implementation; no publish
Test runner: `bun run --cwd backend build`

## Specs

S1. Language update accepts only `es` or `en`.
S2. Onboarding update accepts only `daily`, `weekly`, or `monthly`.
S3. Onboarding accepts between 3 and 5 distinct category IDs.
S4. Primary category belongs to the selected category IDs.
S5. Invalid request bodies return HTTP 400 with a clear JSON error.
S6. Existing authenticated-session and persistence behavior remains unchanged.

## Tasks

T1. Add Zod dependency and shared preference schemas | S1-S4 | inline | done | GREEN: Zod 4.6.7 and shared schemas added
T2. Replace language PUT manual checks with Zod parsing | S1-S5-S6 | inline | done | GREEN: authenticated invalid language returned 400
T3. Replace onboarding PUT manual checks with Zod parsing | S2-S6 | inline | done | GREEN: duplicate and wrong-primary returned 400; valid update returned 200

## Log

L1. "y en el backend ... mejorar las validaciones ... usando Zod."
L2. Apply Zod only to request data and preserve controller/session/database responsibilities.
L3. Express Zod and HttpError middleware are mounted after all routes in app.ts.
L4. getAuthenticatedUserId is shared by the session middleware and both preference controllers.
L5. Verification: backend build passed; authenticated invalid language/duplicate/wrong-primary requests returned 400; valid onboarding update returned 200.
