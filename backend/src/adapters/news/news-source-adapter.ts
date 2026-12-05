export type NormalizedNewsItem = {
  externalId: string;
  title: string;
  description: string | null;
  url: string;
  author: string | null;
  publishedAt: Date;
  sourceScore: number | null;
  commentCount: number | null;
  rawPayload: unknown;
};

export type NewsAdapterOptions = {
  limit?: number;
};

export interface NewsSourceAdapter {
  readonly sourceSlug: "hacker-news";
  fetchNews(options?: NewsAdapterOptions): Promise<NormalizedNewsItem[]>;
}
