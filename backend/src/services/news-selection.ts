export type NewsSelectionRelation = "direct" | "related";

export type NewsSelectionCandidate = {
  id: string;
  title: string;
  publishedAt: Date;
  sourceScore: number | null;
  sourceId: string;
  categoryIds: string[];
};

export type NewsSelectionUser = {
  interestCategoryIds: string[];
  primaryCategoryId: string | null;
};

export type NewsSelectionOptions = {
  now?: Date;
  maxAgeDays?: number;
  limit?: number;
  sentNewsItemIds?: Set<string>;
  newsVoteScores?: Map<string, -1 | 0 | 1>;
};

export type RankedNewsSelection = {
  newsItemId: string;
  relation: NewsSelectionRelation;
  score: number;
};

export function selectRecentNews(
  candidates: NewsSelectionCandidate[],
  user: NewsSelectionUser,
  options: NewsSelectionOptions = {},
): RankedNewsSelection[] {
  const now = options.now ?? new Date();
  const maxAgeMs = (options.maxAgeDays ?? 7) * 24 * 60 * 60 * 1000;
  const limit = options.limit ?? 5;
  const sentIds = options.sentNewsItemIds ?? new Set<string>();
  const voteScores = options.newsVoteScores ?? new Map<string, -1 | 0 | 1>();
  const interestIds = new Set(user.interestCategoryIds);

  const eligible = candidates
    .filter((candidate) => !sentIds.has(candidate.id))
    .filter((candidate) => now.getTime() - candidate.publishedAt.getTime() <= maxAgeMs)
    .filter((candidate) => candidate.publishedAt.getTime() <= now.getTime())
    .map((candidate) => {
      const isPrimary =
        user.primaryCategoryId !== null &&
        candidate.categoryIds.includes(user.primaryCategoryId);
      const isDirect = candidate.categoryIds.some((categoryId) =>
        interestIds.has(categoryId),
      );

      if (!isPrimary && !isDirect) {
        return null;
      }

      const ageHours = Math.max(
        0,
        (now.getTime() - candidate.publishedAt.getTime()) /
          (60 * 60 * 1000),
      );
      const freshnessScore = Math.max(0, 168 - ageHours);
      const primaryScore = isPrimary ? 100 : 0;
      const directScore = isDirect ? 50 : 0;
      const sourceScore = candidate.sourceScore ?? 0;
      const voteAdjustment = (voteScores.get(candidate.id) ?? 0) * 12;

      return {
        newsItemId: candidate.id,
        relation: (isPrimary || isDirect ? "direct" : "related") as NewsSelectionRelation,
        score:
          primaryScore +
          directScore +
          freshnessScore +
          sourceScore * 0.1 +
          voteAdjustment,
      };
    })
    .filter((selection): selection is RankedNewsSelection => selection !== null);

  return eligible
    .sort((left, right) =>
      right.score - left.score ||
      left.newsItemId.localeCompare(right.newsItemId),
    )
    .slice(0, limit);
}
