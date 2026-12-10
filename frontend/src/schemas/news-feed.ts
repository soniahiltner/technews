import { z } from "zod";

export const newsFeedItemSchema = z.object({
  id: z.string(),
  title: z.string(),
  summary: z.string().nullable(),
  sourceName: z.string(),
  sourceUrl: z.url(),
  url: z.url(),
  publishedAt: z.iso.datetime(),
  vote: z.enum(["useful", "notUseful"]).nullable().default(null),
  categories: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      slug: z.string(),
    }),
  ),
});

export const newsFeedResponseSchema = z.object({
  items: z.array(newsFeedItemSchema),
});

export type NewsFeedItem = z.infer<typeof newsFeedItemSchema>;
export type NewsFeedResponse = z.infer<typeof newsFeedResponseSchema>;
