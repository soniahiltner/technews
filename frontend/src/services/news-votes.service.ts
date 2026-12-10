import { api } from "../lib/api";
import { newsVoteSchema, type NewsVoteValue } from "../schemas/news-votes";

export const newsVotesService = {
  async set(newsItemId: string, value: NewsVoteValue) {
    const response = await api.put(`/api/news-votes/${newsItemId}`, { value });
    return newsVoteSchema.parse(response.data).value;
  },

  async remove(newsItemId: string) {
    await api.delete(`/api/news-votes/${newsItemId}`);
    return null;
  },
};
