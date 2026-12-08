import { describe, expect, it } from "vitest";
import { selectRecentNews } from "./news-selection";

describe("selectRecentNews", () => {
  const now = new Date("2026-12-06T00:00:00Z");

  it("prioriza una categoría principal y excluye envíos anteriores", () => {
    const result = selectRecentNews(
      [
        {
          id: "primary",
          title: "Primary",
          publishedAt: new Date("2026-12-05T12:00:00Z"),
          sourceScore: 100,
          sourceId: "hacker-news",
          categoryIds: ["ia"],
        },
        {
          id: "already-sent",
          title: "Sent",
          publishedAt: new Date("2026-12-05T18:00:00Z"),
          sourceScore: 500,
          sourceId: "hacker-news",
          categoryIds: ["ia"],
        },
        {
          id: "direct",
          title: "Direct",
          publishedAt: new Date("2026-12-05T20:00:00Z"),
          sourceScore: 50,
          sourceId: "hacker-news",
          categoryIds: ["software"],
        },
      ],
      {
        interestCategoryIds: ["ia", "software"],
        primaryCategoryId: "ia",
      },
      {
        now,
        sentNewsItemIds: new Set(["already-sent"]),
      },
    );

    expect(result[0]?.newsItemId).toBe("primary");
    expect(result[0]?.relation).toBe("direct");
    expect(result.map((item) => item.newsItemId)).not.toContain("already-sent");
  });

  it("excluye noticias antiguas y futuras", () => {
    const result = selectRecentNews(
      [
        {
          id: "old",
          title: "Old",
          publishedAt: new Date("2026-11-28T00:00:00Z"),
          sourceScore: 100,
          sourceId: "hacker-news",
          categoryIds: ["ia"],
        },
        {
          id: "future",
          title: "Future",
          publishedAt: new Date("2026-12-07T00:00:00Z"),
          sourceScore: 100,
          sourceId: "hacker-news",
          categoryIds: ["ia"],
        },
      ],
      {
        interestCategoryIds: ["ia"],
        primaryCategoryId: "ia",
      },
      { now },
    );

    expect(result).toEqual([]);
  });

  it("marca contenido seleccionado como direct, incluso sin categoría principal", () => {
    const result = selectRecentNews(
      [
        {
          id: "direct",
          title: "Direct",
          publishedAt: new Date("2026-12-05T23:00:00Z"),
          sourceScore: 10,
          sourceId: "hacker-news",
          categoryIds: ["software"],
        },
      ],
      {
        interestCategoryIds: ["software"],
        primaryCategoryId: null,
      },
      { now },
    );

    expect(result).toEqual([
      expect.objectContaining({
        newsItemId: "direct",
        relation: "direct",
      }),
    ]);
  });

  it("applies a limited vote adjustment without excluding candidates", () => {
    const candidates = [
      {
        id: "useful",
        title: "Useful",
        publishedAt: new Date("2026-12-05T23:00:00Z"),
        sourceScore: 10,
        sourceId: "hacker-news",
        categoryIds: ["software"],
      },
      {
        id: "not-useful",
        title: "Not useful",
        publishedAt: new Date("2026-12-05T22:00:00Z"),
        sourceScore: 10,
        sourceId: "hacker-news",
        categoryIds: ["software"],
      },
    ];

    const result = selectRecentNews(
      candidates,
      {
        interestCategoryIds: ["software"],
        primaryCategoryId: null,
      },
      {
        now,
        newsVoteScores: new Map([
          ["useful", 1],
          ["not-useful", -1],
        ]),
      },
    );

    expect(result).toHaveLength(2);
    expect(result[0]?.newsItemId).toBe("useful");
  });
});
