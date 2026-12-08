import { Router } from "express";
import {
  getNewsVote,
  removeNewsVote,
  setNewsVote,
  createNewsActionTokenForUser,
  redeemNewsActionToken,
} from "../controllers/preferences/news-votes.controller.js";
import { requireSession } from "../middleware/require-session.js";

export const newsVotesRouter = Router();

newsVotesRouter.get(
  "/:newsItemId",
  requireSession,
  getNewsVote,
);
newsVotesRouter.put(
  "/:newsItemId",
  requireSession,
  setNewsVote,
);
newsVotesRouter.delete(
  "/:newsItemId",
  requireSession,
  removeNewsVote,
);
newsVotesRouter.post(
  "/:newsItemId/action-token",
  requireSession,
  createNewsActionTokenForUser,
);
newsVotesRouter.get(
  "/actions/:token",
  redeemNewsActionToken,
);
