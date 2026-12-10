import { useQuery } from "@tanstack/react-query";
import { newsFeedService } from "../services/news-feed.service";

export const newsFeedQueryKey = ["news-feed"] as const;

export function useNewsFeed() {
  const query = useQuery({
    queryKey: newsFeedQueryKey,
    queryFn: ({ signal }) => newsFeedService.get(signal),
  });

  return {
    items: query.data?.items ?? [],
    isLoading: query.isLoading,
    isRefreshing: query.isFetching && !query.isLoading,
    error: query.error instanceof Error ? query.error.message : "",
    refetch: query.refetch,
  };
}
