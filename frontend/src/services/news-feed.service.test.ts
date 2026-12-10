import { beforeEach, describe, expect, it, vi } from "vitest";

const apiMocks = vi.hoisted(() => ({
  get: vi.fn(),
}));

vi.mock("../lib/api", () => ({
  api: {
    get: apiMocks.get,
  },
}));

import { newsFeedService } from "./news-feed.service";

describe("newsFeedService", () => {
  beforeEach(() => {
    apiMocks.get.mockReset();
  });

  it("loads and validates the personalized feed", async () => {
    const data = {
      items: [
        {
          id: "news-1",
          title: "Una noticia",
          summary: "Un resumen.",
          sourceName: "Fuente",
          sourceUrl: "https://example.com",
          url: "https://example.com/news-1",
          publishedAt: "2026-12-10T08:00:00.000Z",
          categories: [
            {
              id: "ia",
              name: "Inteligencia artificial",
              slug: "inteligencia-artificial",
            },
          ],
        },
      ],
    };
    apiMocks.get.mockResolvedValue({ data });

    await expect(newsFeedService.get()).resolves.toEqual({
      items: data.items.map((item) => ({ ...item, vote: null })),
    });
    expect(apiMocks.get).toHaveBeenCalledWith("/api/news-feed", {
      signal: undefined,
    });
  });

  it("rejects invalid feed URLs at the response boundary", async () => {
    apiMocks.get.mockResolvedValue({
      data: {
        items: [
          {
            id: "news-1",
            title: "Una noticia",
            summary: null,
            sourceName: "Fuente",
            sourceUrl: "not-a-url",
            url: "not-a-url",
            publishedAt: "invalid-date",
            categories: [],
          },
        ],
      },
    });

    await expect(newsFeedService.get()).rejects.toThrow();
  });
});
