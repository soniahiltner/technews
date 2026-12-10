import { api } from "../lib/api";
import { isAuthenticatedSessionActive } from "../lib/auth-session-state";
import {
  newsFeedResponseSchema,
  type NewsFeedResponse,
} from "../schemas/news-feed";

export const newsFeedService = {
  async get(signal?: AbortSignal): Promise<NewsFeedResponse> {
    if (!isAuthenticatedSessionActive()) {
      throw new Error("Authenticated session ended.");
    }

    const response = await api.get<NewsFeedResponse>(
      "/api/news-feed",
      { signal },
    );
    return newsFeedResponseSchema.parse(response.data);
  },
};
