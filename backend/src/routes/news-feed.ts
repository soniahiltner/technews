import { Router } from "express";
import { getNewsFeed } from "../controllers/news-feed.controller.js";
import { requireSession } from "../middleware/require-session.js";

export const newsFeedRouter = Router();

newsFeedRouter.get("/", requireSession, getNewsFeed);
