import { prisma } from "../lib/prisma.js";
import {
  selectRecentNews,
  type RankedNewsSelection,
} from "./news-selection.js";

export type NewsSelectionServiceOptions = {
  now?: Date;
  maxAgeDays?: number;
  limit?: number;
  excludeDelivered?: boolean;
  respectDigestPause?: boolean;
};

export class NewsSelectionService {
  constructor(private readonly db = prisma) {}

  async selectForUser(
    userId: string,
    options: NewsSelectionServiceOptions = {},
  ): Promise<RankedNewsSelection[]> {
    const now = options.now ?? new Date();
    const maxAgeDays = options.maxAgeDays ?? 7;
    const limit = options.limit ?? 5;
    const excludeDelivered = options.excludeDelivered ?? true;
    const respectDigestPause = options.respectDigestPause ?? true;
    const cutoff = new Date(
      now.getTime() - maxAgeDays * 24 * 60 * 60 * 1000,
    );

    const [user, sentDeliveries, newsVotes] = await Promise.all([
      this.db.user.findUnique({
        where: { id: userId },
        select: {
          digestPausedAt: true,
          digestPausedUntil: true,
          interests: {
            select: {
              categoryId: true,
              isPrimary: true,
            },
          },
        },
      }),
      this.db.newsDelivery.findMany({
        where: { userId, status: "sent" },
        select: { newsItemId: true },
      }),
      this.db.newsVote.findMany({
        where: { userId },
        select: { newsItemId: true, value: true },
      }),
    ]);

    if (!user) {
      throw new Error("User not found.");
    }

    if (
      respectDigestPause &&
      user.digestPausedAt !== null &&
      (user.digestPausedUntil === null ||
        user.digestPausedUntil.getTime() > now.getTime())
    ) {
      return [];
    }

    const duplicateMembers = await this.db.newsDuplicateMember.findMany({
      select: { newsItemId: true },
    });
    const duplicateIds = new Set(
      duplicateMembers.map((member) => member.newsItemId),
    );

    const newsItems = await this.db.newsItem.findMany({
      where: {
        deletedAt: null,
        publishedAt: {
          gte: cutoff,
          lte: now,
        },
        source: {
          active: true,
        },
        contentReviews: {
          none: {
            status: "rejected",
          },
        },
      },
      select: {
        id: true,
        title: true,
        publishedAt: true,
        sourceScore: true,
        sourceId: true,
        categories: {
          select: { categoryId: true },
        },
      },
    });

    const sentIds = excludeDelivered
      ? new Set(sentDeliveries.map((delivery) => delivery.newsItemId))
      : new Set<string>();
    const newsVoteScores = new Map(
      newsVotes.map((vote) => [
        vote.newsItemId,
        vote.value === "useful" ? 1 : -1,
      ] as const),
    );
    const primaryCategoryId =
      user.interests.find((interest) => interest.isPrimary)?.categoryId ?? null;

    return selectRecentNews(
      newsItems
        .filter((item) => !duplicateIds.has(item.id))
        .map((item) => ({
          id: item.id,
          title: item.title,
          publishedAt: item.publishedAt,
          sourceScore: item.sourceScore,
          sourceId: item.sourceId,
          categoryIds: item.categories.map((entry) => entry.categoryId),
        })),
      {
        interestCategoryIds: user.interests.map(
          (interest) => interest.categoryId,
        ),
        primaryCategoryId,
      },
      {
        now,
        maxAgeDays,
        limit,
        sentNewsItemIds: sentIds,
        newsVoteScores,
      },
    );
  }
}
