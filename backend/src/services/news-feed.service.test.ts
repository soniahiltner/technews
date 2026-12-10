import { describe, expect, it, vi } from "vitest";
import { NewsFeedService } from "./news-feed.service";

function createService() {
  const selectionService = {
    selectForUser: vi.fn(async () => [
      { newsItemId: "news-2", relation: "direct" as const, score: 220 },
      { newsItemId: "news-1", relation: "direct" as const, score: 210 },
    ]),
  };
  const db = {
    user: {
      findUnique: vi.fn(async () => ({ preferredLanguage: "es" })),
    },
    newsItem: {
      findMany: vi.fn(async () => [
        {
          id: "news-1",
          votes: [{ value: "useful" }],
          title: "Primera noticia",
          description: "Descripción fallback",
          url: "https://example.com/one",
          publishedAt: new Date("2026-12-09T10:00:00Z"),
          source: {
            name: "Fuente",
            baseUrl: "https://example.com",
          },
          summaries: [
            {
              language: "es",
              status: "succeeded",
              content: "Resumen en español",
            },
          ],
          categories: [
            {
              category: {
                id: "ia",
                name: "Inteligencia artificial",
                slug: "inteligencia-artificial",
              },
            },
          ],
        },
        {
          id: "news-2",
          votes: [],
          title: "Segunda noticia",
          description: "Sin resumen",
          url: null,
          publishedAt: new Date("2026-12-09T11:00:00Z"),
          source: {
            name: "Otra fuente",
            baseUrl: "https://another.example.com",
          },
          summaries: [],
          categories: [],
        },
      ]),
    },
  };

  return {
    service: new NewsFeedService(db as never, selectionService as never),
    selectionService,
  };
}

describe("NewsFeedService", () => {
  it("returns personalized items in ranking order with a language fallback", async () => {
    const { service, selectionService } = createService();

    const result = await service.getForUser("user-1");

    expect(selectionService.selectForUser).toHaveBeenCalledWith("user-1", {
      limit: 6,
      excludeDelivered: false,
      respectDigestPause: false,
      maxAgeDays: 14,
    });
    expect(result.map((item) => item.id)).toEqual(["news-2", "news-1"]);
    expect(result[0]).toMatchObject({
      summary: "Sin resumen",
      url: "https://another.example.com",
      vote: null,
    });
    expect(result[1]).toMatchObject({
      summary: "Resumen en español",
      vote: "useful",
      categories: [
        {
          id: "ia",
          slug: "inteligencia-artificial",
        },
      ],
    });
  });
});
