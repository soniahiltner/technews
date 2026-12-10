import { useMutation, useQueryClient } from "@tanstack/react-query";
import { newsFeedQueryKey } from "./useNewsFeed";
import { newsVotesService } from "../services/news-votes.service";
import type { NewsFeedResponse } from "../schemas/news-feed";
import type { NewsVoteValue } from "../schemas/news-votes";

export function useNewsVote(newsItemId: string) {
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: async ({
      currentVote,
      nextVote,
    }: {
      currentVote: NewsVoteValue | null;
      nextVote: NewsVoteValue;
    }) =>
      currentVote === nextVote
        ? newsVotesService.remove(newsItemId)
        : newsVotesService.set(newsItemId, nextVote),
    onMutate: async ({ currentVote, nextVote }) => {
      await queryClient.cancelQueries({ queryKey: newsFeedQueryKey });
      const previous = queryClient.getQueryData<NewsFeedResponse>(
        newsFeedQueryKey,
      );
      const resolvedVote = currentVote === nextVote ? null : nextVote;

      queryClient.setQueryData<NewsFeedResponse>(
        newsFeedQueryKey,
        (current) =>
          current
            ? {
                items: current.items.map((item) =>
                  item.id === newsItemId
                    ? { ...item, vote: resolvedVote }
                    : item,
                ),
              }
            : current,
      );
      return { previous };
    },
    onError: (_error, _variables, context) => {
      if (context?.previous) {
        queryClient.setQueryData(newsFeedQueryKey, context.previous);
      }
    },
  });

  return {
    setVote: (currentVote: NewsVoteValue | null, nextVote: NewsVoteValue) =>
      mutation.mutateAsync({ currentVote, nextVote }),
    isSaving: mutation.isPending,
    error: mutation.error instanceof Error ? mutation.error.message : "",
  };
}
