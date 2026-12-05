import { describe, expect, it, vi } from "vitest";
import {
  NewsIngestionService,
  type NewsIngestionPrisma,
} from "./news-ingestion-service.js";
import type {
  NewsSourceAdapter,
  NormalizedNewsItem,
} from "./news-source-adapter.js";

function createMockDb(initialExistingId?: string) {
  const runUpdates: Array<Record<string, unknown>> = [];
  const upserts: Array<Record<string, unknown>> = [];

  const db: NewsIngestionPrisma = {
    newsSource: {
      findUnique: vi.fn(async ({ where }) => ({
        id: `${where.slug}-id`,
        slug: where.slug,
        active: true,
      })),
    },
    newsIngestionRun: {
      create: vi.fn(async ({ data }) => ({ id: data.id })),
      update: vi.fn(async ({ data }) => {
        runUpdates.push(data);
        return { id: "run-id" };
      }),
    },
    $transaction: vi.fn(async (callback) =>
      callback({
        newsItem: {
          findUnique: vi.fn(async () =>
            initialExistingId ? { id: initialExistingId } : null,
          ),
          upsert: vi.fn(async (args) => {
            upserts.push(args);
            return { id: "news-id" };
          }),
        },
      }),
    ),
  };

  return { db, runUpdates, upserts };
}

function createAdapter(
  sourceSlug: string,
  items: NormalizedNewsItem[] = [],
): NewsSourceAdapter {
  return {
    sourceSlug,
    fetchNews: vi.fn(async () => items),
  };
}

describe("NewsIngestionService", () => {
  it("creates a NewsItem on first ingestion", async () => {
    const { db, upserts, runUpdates } = createMockDb();
    const adapter = createAdapter("hacker-news", [
      {
        externalId: "101",
        title: "Valid story",
        description: null,
        url: "https://example.com",
        author: "alice",
        publishedAt: new Date("2026-12-05T00:00:00Z"),
        sourceScore: 42,
        commentCount: 7,
        rawPayload: { id: 101 },
      },
    ]);

    const result = await new NewsIngestionService(adapter, db).ingest();

    expect(result.itemsCreated).toBe(1);
    expect(result.itemsUpdated).toBe(0);
    expect(upserts).toHaveLength(1);
    expect(runUpdates.at(-1)).toMatchObject({
      status: "succeeded",
      itemsFound: 1,
      itemsCreated: 1,
      itemsUpdated: 0,
    });
  });

  it("updates an existing NewsItem on rerun", async () => {
    const { db, upserts, runUpdates } = createMockDb("existing-id");
    const adapter = createAdapter("hacker-news", [
      {
        externalId: "101",
        title: "Updated story",
        description: "Updated",
        url: "https://example.com",
        author: "alice",
        publishedAt: new Date("2026-12-05T00:00:00Z"),
        sourceScore: 50,
        commentCount: 8,
        rawPayload: { id: 101 },
      },
    ]);

    const result = await new NewsIngestionService(adapter, db).ingest();

    expect(result.itemsCreated).toBe(0);
    expect(result.itemsUpdated).toBe(1);
    expect(upserts).toHaveLength(1);
    expect(runUpdates.at(-1)).toMatchObject({
      status: "succeeded",
      itemsUpdated: 1,
    });
  });

  it("continues other sources when one source fails", async () => {
    const { db, runUpdates } = createMockDb();
    const successAdapter = createAdapter("hacker-news", [
      {
        externalId: "101",
        title: "Valid story",
        description: null,
        url: "https://example.com",
        author: "alice",
        publishedAt: new Date("2026-12-05T00:00:00Z"),
        sourceScore: 42,
        commentCount: 7,
        rawPayload: { id: 101 },
      },
    ]);
    const failingAdapter: NewsSourceAdapter = {
      sourceSlug: "broken-source",
      fetchNews: vi.fn(async () => {
        throw new Error("source unavailable");
      }),
    };

    const result = await new NewsIngestionService(successAdapter, db).ingestSources(
      [successAdapter, failingAdapter],
    );

    expect(result.results).toHaveLength(1);
    expect(result.failures).toEqual([
      {
        sourceSlug: "broken-source",
        error: "source unavailable",
      },
    ]);
    expect(runUpdates).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ status: "succeeded", itemsFound: 1 }),
        expect.objectContaining({ status: "failed" }),
      ]),
    );
  });
});
