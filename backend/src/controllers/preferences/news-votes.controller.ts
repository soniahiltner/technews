import type { Request, Response } from "express";
import { prisma } from "../../lib/prisma.js";
import { HttpError } from "../../errors/http-error.js";
import { getAuthenticatedUserId } from "../../middleware/require-session.js";
import { newsVoteSchema } from "../../schemas/news-votes.js";
import {
  createNewsActionToken,
  verifyNewsActionToken,
  type NewsAction,
} from "../../lib/news-action-token.js";

function getRequiredParam(req: Request, name: string) {
  const value = req.params[name];
  if (typeof value !== "string" || value.length === 0) {
    throw new HttpError(400, `Missing ${name}.`);
  }
  return value;
}

export async function getNewsVote(req: Request, res: Response) {
  const userId = getAuthenticatedUserId(res);
  const newsItemId = getRequiredParam(req, "newsItemId");

  const vote = await prisma.newsVote.findUnique({
    where: {
      userId_newsItemId: { userId, newsItemId },
    },
    select: { value: true },
  });

  res.status(200).json({ value: vote?.value ?? null });
}

export async function setNewsVote(req: Request, res: Response) {
  const userId = getAuthenticatedUserId(res);
  const newsItemId = getRequiredParam(req, "newsItemId");
  const { value } = newsVoteSchema.parse(req.body);

  const newsItem = await prisma.newsItem.findUnique({
    where: { id: newsItemId },
    select: { id: true },
  });
  if (!newsItem) throw new HttpError(404, "News item not found.");

  await prisma.newsVote.upsert({
    where: {
      userId_newsItemId: { userId, newsItemId },
    },
    create: {
      userId,
      newsItemId,
      value,
    },
    update: { value },
  });

  res.status(200).json({ value });
}

export async function removeNewsVote(req: Request, res: Response) {
  const userId = getAuthenticatedUserId(res);
  const newsItemId = getRequiredParam(req, "newsItemId");

  await prisma.newsVote.deleteMany({
    where: { userId, newsItemId },
  });

  res.status(204).end();
}

export async function createNewsActionTokenForUser(
  req: Request,
  res: Response,
) {
  const userId = getAuthenticatedUserId(res);
  const newsItemId = getRequiredParam(req, "newsItemId");
  const action = req.body?.action as NewsAction | undefined;

  if (!["useful", "notUseful", "remove"].includes(action ?? "")) {
    throw new HttpError(400, "Invalid news action.");
  }

  const secret =
    process.env["BETTER_AUTH_SECRET"]?.trim() ??
    process.env["NEWS_ACTION_SECRET"]?.trim();
  if (!secret) throw new HttpError(500, "News action secret is not configured.");

  const token = createNewsActionToken(
    { userId, newsItemId, action: action as NewsAction },
    secret,
  );

  res.status(201).json({ token });
}

export async function redeemNewsActionToken(req: Request, res: Response) {
  const secret =
    process.env["BETTER_AUTH_SECRET"]?.trim() ??
    process.env["NEWS_ACTION_SECRET"]?.trim();
  if (!secret) throw new HttpError(500, "News action secret is not configured.");

  const token = getRequiredParam(req, "token");
  const payload = verifyNewsActionToken(token, secret);
  if (!payload) throw new HttpError(410, "The news action link has expired.");

  if (payload.action === "remove") {
    await prisma.newsVote.deleteMany({
      where: {
        userId: payload.userId,
        newsItemId: payload.newsItemId,
      },
    });
  } else {
    await prisma.newsVote.upsert({
      where: {
        userId_newsItemId: {
          userId: payload.userId,
          newsItemId: payload.newsItemId,
        },
      },
      create: {
        userId: payload.userId,
        newsItemId: payload.newsItemId,
        value: payload.action,
      },
      update: { value: payload.action },
    });
  }

  res.status(200).json({
    value: payload.action === "remove" ? null : payload.action,
  });
}
