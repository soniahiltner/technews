import { prisma } from "../lib/prisma.js";
import { NewsSelectionService } from "./news-selection-service.js";

export type NewsFeedItem = {
  id: string;
  title: string;
  summary: string | null;
  sourceName: string;
  sourceUrl: string;
  url: string;
  publishedAt: string;
  vote: "useful" | "notUseful" | null;
  categories: Array<{
    id: string;
    name: string;
    slug: string;
  }>;
};

export class NewsFeedService {
  constructor(
    private readonly db = prisma,
    private readonly selectionService = new NewsSelectionService(),
  ) {}

  async getForUser(userId: string): Promise<NewsFeedItem[]> {
    const [user, ranked] = await Promise.all([
      this.db.user.findUnique({
        where: { id: userId },
        select: { preferredLanguage: true },
      }),
      this.selectionService.selectForUser(userId, {
        limit: 6,
        excludeDelivered: false,
        respectDigestPause: false,
        maxAgeDays: 14,
      }),
    ]);

    if (!user) {
      throw new Error("User not found.");
    }

    if (ranked.length === 0) {
      return [];
    }

    const newsItems = await this.db.newsItem.findMany({
      where: {
        id: { in: ranked.map((item) => item.newsItemId) },
        deletedAt: null,
      },
      select: {
        id: true,
        title: true,
        description: true,
        url: true,
        publishedAt: true,
        source: {
          select: {
            name: true,
            baseUrl: true,
          },
        },
        summaries: {
          where: {
            status: { in: ["succeeded", "fallback"] },
            content: { not: null },
          },
          select: {
            language: true,
            content: true,
          },
        },
        categories: {
          select: {
            category: {
              select: {
                id: true,
                name: true,
                slug: true,
              },
            },
          },
        },
        votes: {
          where: { userId },
          select: { value: true },
          take: 1,
        },
      },
    });
    const itemsById = new Map(newsItems.map((item) => [item.id, item]));

    return ranked.flatMap((selection) => {
      const item = itemsById.get(selection.newsItemId);
      if (!item) return [];

      const summary =
        item.summaries.find(
          (entry) => entry.language === user.preferredLanguage,
        )?.content ?? null;

      return [
        {
          id: item.id,
          title: item.title,
          summary: summary ?? item.description,
          sourceName: item.source.name,
          sourceUrl: item.source.baseUrl,
          url: item.url ?? item.source.baseUrl,
          publishedAt: item.publishedAt.toISOString(),
          vote: item.votes[0]?.value ?? null,
          categories: item.categories.map((entry) => entry.category),
        },
      ];
    });
  }
}
