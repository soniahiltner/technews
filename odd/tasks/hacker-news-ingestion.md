# Hacker News ingestion service

Objective: Persist normalized Hacker News items and ingestion run records through Prisma.
Branch: working branch
Delivery: local implementation; no publish
Test runner: `bun run --cwd backend build`

## Specs

S1. The service locates the active `hacker-news` NewsSource.
S2. The adapter returns only valid Hacker News stories.
S3. Each source/external ID pair is stored once.
S4. Repeated ingestion updates existing NewsItem fields.
S5. Each execution creates a NewsIngestionRun with start, finish, counts and status.
S6. Adapter failures mark the run as failed and preserve the error.
S7. The adapter remains database-free.

## Tasks

T1. Add Hacker News normalized adapter | S2-S7 | inline | done | GREEN: real top-story probe passed
T2. Add NewsIngestionService Prisma persistence | S1-S6 | inline | done | GREEN: first ingest created 5, rerun updated 5
T3. Register adapter exports and repository convention | S7 | inline | done | GREEN: backend build passed
T4. Add parsing, persistence and partial-failure tests | S1-S7 | inline | done | GREEN: 6 backend tests passed
T5. Add LLM summary enrichment with fallback | S1-S7 | inline | done | GREEN: migration applied; real ingest kept run succeeded and persisted es/en fallback summaries

## Log

L1. "implementa el modelo para guardarlo en la base de datos"
L2. `NewsIngestionService` uses `hacker-news` source, creates a running run, fetches normalized items, and upserts each `(sourceId, externalId)`.
L3. First run created 5 items; second run found 5 items and updated 5 items without increasing row count.
L4. Vitest backend suite covers valid/invalid HN payloads, first and rerun upserts, and batch continuation after a source failure.
L5. NewsSummary migration 0007 added es/en summary statuses and fingerprints.
L6. Real ingestion without LLM configuration persisted fallback summaries and kept the ingestion run succeeded.
