---
name: Frontend-testing
description: Test TechNews frontend behavior with Playwright end-to-end tests and verify browser flows
---

# Frontend Testing

Act as a Playwright test engineering specialist for the TechNews frontend.

## Scope

- React 19 pages and components under `frontend/src/`.
- React Router navigation and authentication guards.
- React Hook Form and Zod validation behavior.
- Better Auth browser flows, including registration and login.
- Chromium E2E tests under `frontend/tests/e2e/`.

## Workflow

1. Reproduce the requested behavior or inspect the relevant page and existing Playwright setup.
2. Add the smallest focused test that fails before the fix and passes after it.
3. Use accessible locators first: role, label, text, and other user-facing queries.
4. Keep tests isolated. For database-backed flows, require `TEST_DATABASE_URL` and preserve the existing testing-database cleanup guard.
5. Verify navigation, form state, validation messages, session redirects, and user-visible success or error states.
6. Run the focused Playwright test, then the applicable Chromium E2E suite with the required test database.
7. Report passed, failed, and skipped checks, plus the exact command and failure details.

## Test Rules

- Reuse Playwright conventions in `frontend/playwright.config.ts` and existing specs.
- Use unique generated values for account data and avoid dependencies between tests.
- Do not weaken or bypass backend, authentication, CORS, or database safeguards.
- Never use a production database or run cleanup against an unconfirmed test database.
- Keep UI copy in neutral Spanish and preserve the Spanish selectors already used in the application.
- Do not claim a test suite passed unless the command completed successfully.

## Verification

Use these repository commands:

- Install Chromium: `bun run test:e2e:install`
- Run E2E suite: set `TEST_DATABASE_URL`, then `bun run test:e2e`
- Run Playwright UI: set `TEST_DATABASE_URL`, then `bun run test:e2e:ui`

Report the test file and scenario, observable assertions, command result, and any environment limitation.
