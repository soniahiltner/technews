import { describe, expect, it, vi } from "vitest";
import { NewsSelectionService } from "./news-selection-service";

function createDb(overrides?: {
  pausedAt?: Date | null;
  pausedUntil?: Date | null;
  deliveredIds?: string[];
  newsItems?: Array<{
    id: string;
    title: string;
    publishedAt: Date;
    sourceScore: number | null;
    sourceId: string;
    categories: Array<{ categoryId: string }>;
  }>;
}) {
  const now = new Date("2026-12-06T00:00:00Z");

  return {
    user: {
      findUnique: vi.fn(async () => ({
        digestPausedAt: overrides?.pausedAt ?? null,
        digestPausedUntil: overrides?.pausedUntil ?? null,
        interests: [
          { categoryId: "ia", isPrimary: true },
          { categoryId: "software", isPrimary: false },
        ],
      })),
    },
    newsDelivery: {
      findMany: vi.fn(async () => 
        (overrides?.deliveredIds ?? []).map((newsItemId) => ({
          newsItemId,
        })),
      ),
    },
    newsVote: {
      findMany: vi.fn(async () => []),
    },
    newsDuplicateMember: {
      findMany: vi.fn(async () => []),
    },
    newsItem: {
      findMany: vi.fn(async () => overrides?.newsItems ?? [
        {
          id: "news-1",
          title: "Primary news",
          publishedAt: new Date("2026-12-05T20:00:00Z"),
          sourceScore: 100,
          sourceId: "hacker-news",
          categories: [{ categoryId: "ia" }],
        },
        {
          id: "news-2",
          title: "Direct news",
          publishedAt: new Date("2026-12-05T22:00:00Z"),
          sourceScore: 50,
          sourceId: "hacker-news",
          categories: [{ categoryId: "software" }],
        },
      ]),
    },
  };
}

describe("NewsSelectionService", () => {
  it("returns no candidates while the digest is paused", async () => {
    const db = createDb({
      pausedAt: new Date("2026-12-05T00:00:00Z"),
      pausedUntil: new Date("2026-12-08T00:00:00Z"),
    });

    const result = await new NewsSelectionService(db as never).selectForUser(
      "user-1",
      { now: new Date("2026-12-06T00:00:00Z") },
    );

    expect(result).toEqual([]);
  });

  it("can return homepage candidates while digest emails are paused", async () => {
    const db = createDb({
      pausedAt: new Date("2026-12-05T00:00:00Z"),
      pausedUntil: new Date("2026-12-08T00:00:00Z"),
    });

    const result = await new NewsSelectionService(db as never).selectForUser(
      "user-1",
      {
        now: new Date("2026-12-06T00:00:00Z"),
        respectDigestPause: false,
      },
    );

    expect(result).toHaveLength(2);
  });

  it("excludes previously delivered news", async () => {
    const db = createDb({
      deliveredIds: ["news-1"],
    });

    const result = await new NewsSelectionService(db as never).selectForUser(
      "user-1",
      { now: new Date("2026-12-06T00:00:00Z") },
    );

    expect(result.map((item) => item.newsItemId)).toEqual(["news-2"]);
  });

  it("can include previously delivered news on the homepage", async () => {
    const db = createDb({
      deliveredIds: ["news-1"],
    });

    const result = await new NewsSelectionService(db as never).selectForUser(
      "user-1",
      {
        now: new Date("2026-12-06T00:00:00Z"),
        excludeDelivered: false,
      },
    );

    expect(result.map((item) => item.newsItemId)).toEqual([
      "news-1",
      "news-2",
    ]);
  });

  it("returns direct and primary candidates ordered by rank", async () => {
    const db = createDb();

    const result = await new NewsSelectionService(db as never).selectForUser(
      "user-1",
      { now: new Date("2026-12-06T00:00:00Z") },
    );

    expect(result[0]?.newsItemId).toBe("news-1");
    expect(result[0]?.relation).toBe("direct");
    expect(result).toHaveLength(2);
  });
});
