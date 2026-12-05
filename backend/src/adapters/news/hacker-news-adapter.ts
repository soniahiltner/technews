import { z } from "zod";
import type {
  NewsSourceAdapter,
  NormalizedNewsItem,
  NewsAdapterOptions,
} from "./news-source-adapter.js";

const DEFAULT_API_BASE_URL = "https://hacker-news.firebaseio.com/v0";
const DEFAULT_LIMIT = 30;
const MAX_LIMIT = 500;
const REQUEST_TIMEOUT_MS = 10_000;

const hackerNewsItemSchema = z
  .object({
    id: z.number().int().positive(),
    type: z.enum(["job", "story", "comment", "poll", "pollopt"]).optional(),
    by: z.string().optional(),
    time: z.number().int().positive().optional(),
    text: z.string().nullable().optional(),
    dead: z.boolean().optional(),
    deleted: z.boolean().optional(),
    url: z.string().nullable().optional(),
    score: z.number().int().optional(),
    title: z.string().optional(),
    descendants: z.number().int().optional(),
  })
  .loose();

const hackerNewsStorySchema = hackerNewsItemSchema.extend({
  type: z.literal("story").optional(),
  title: z.string().min(1),
  time: z.number().int().positive(),
});

type HackerNewsItem = z.infer<typeof hackerNewsItemSchema>;

export class HackerNewsAdapter implements NewsSourceAdapter {
  readonly sourceSlug = "hacker-news" as const;

  constructor(private readonly apiBaseUrl = DEFAULT_API_BASE_URL) {}

  async fetchNews(
    options: NewsAdapterOptions = {},
  ): Promise<NormalizedNewsItem[]> {
    const limit = normalizeLimit(options.limit);
    const storyIds = await this.fetchStoryIds();
    const selectedIds = storyIds.slice(0, limit);
    const stories = await this.fetchStories(selectedIds);

    return stories
      .map((story) => this.normalizeStory(story))
      .filter((story): story is NormalizedNewsItem => story !== null);
  }

  private normalizeUrl(apiBaseUrl: string) {
    return apiBaseUrl.replace(/\/+$/, "");
  }

  private async fetchStoryIds(): Promise<number[]> {
    const response = await fetch(
      `${this.normalizeUrl(this.apiBaseUrl)}/topstories.json`,
      { signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) },
    );

    if (!response.ok) {
      throw new Error(
        `Hacker News top stories request failed with status ${response.status}.`,
      );
    }

    const data = z.array(z.number().int().positive()).parse(
      await response.json(),
    );
    return data;
  }

  private async fetchStories(ids: number[]): Promise<HackerNewsItem[]> {
    const stories: HackerNewsItem[] = [];

    for (let offset = 0; offset < ids.length; offset += 10) {
      const batch = ids.slice(offset, offset + 10);
      const batchResults = await Promise.all(
        batch.map((id) => this.fetchStory(id)),
      );
      stories.push(...batchResults.filter((item): item is HackerNewsItem => item !== null));
    }

    return stories;
  }

  private async fetchStory(id: number): Promise<HackerNewsItem | null> {
    try {
      const response = await fetch(
        `${this.normalizeUrl(this.apiBaseUrl)}/item/${id}.json`,
        { signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) },
      );

      if (!response.ok) {
        throw new Error(
          `Hacker News item ${id} request failed with status ${response.status}.`,
        );
      }

      const data = hackerNewsItemSchema.parse(await response.json());
      if (
        data.deleted === true ||
        data.dead === true ||
        (data.type !== undefined && data.type !== "story")
      ) {
        return null;
      }

      return hackerNewsStorySchema.parse(data);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return null;
      }
      throw error;
    }
  }

  private normalizeStory(story: HackerNewsItem): NormalizedNewsItem | null {
    const result = hackerNewsStorySchema.safeParse(story);
    if (!result.success) {
      return null;
    }

    const item = result.data;
    const articleUrl =
      item.url?.trim() ||
      `https://news.ycombinator.com/item?id=${item.id}`;

    return {
      externalId: String(item.id),
      title: item.title,
      description: normalizeDescription(item.text),
      url: articleUrl,
      author: item.by?.trim() || null,
      publishedAt: new Date(item.time * 1000),
      sourceScore: item.score ?? null,
      commentCount: item.descendants ?? null,
      rawPayload: item,
    };
  }
}

function normalizeLimit(limit: number | undefined) {
  if (limit === undefined) return DEFAULT_LIMIT;
  if (!Number.isInteger(limit) || limit < 1) return DEFAULT_LIMIT;
  return Math.min(limit, MAX_LIMIT);
}

function normalizeDescription(text: string | null | undefined) {
  if (!text) return null;
  const trimmed = text.trim();
  return trimmed || null;
}
