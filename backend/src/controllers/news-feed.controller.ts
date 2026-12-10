import type { Request, Response } from "express";
import { getAuthenticatedUserId } from "../middleware/require-session.js";
import { newsFeedResponseSchema } from "../schemas/news-feed.js";
import { NewsFeedService } from "../services/news-feed.service.js";

const newsFeedService = new NewsFeedService();

export async function getNewsFeed(_req: Request, res: Response) {
  const userId = getAuthenticatedUserId(res);
  const items = await newsFeedService.getForUser(userId);

  res.status(200).json(newsFeedResponseSchema.parse({ items }));
}
