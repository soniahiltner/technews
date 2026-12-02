import type { Request, Response } from "express";
import { Router } from "express";
import { fromNodeHeaders } from "better-auth/node";
import { auth } from "../lib/auth.js";
import { prisma } from "../lib/prisma.js";

type PreferredLanguage = "es" | "en";

async function requireSession(req: Request, res: Response) {
  const session = await auth.api.getSession({
    headers: fromNodeHeaders(req.headers),
  });

  if (!session?.user?.id) {
    res.status(401).json({ error: "Authentication required." });
    return null;
  }

  return session;
}

export const languagePreferencesRouter = Router();

languagePreferencesRouter.get("/language", async (req, res) => {
  const session = await requireSession(req, res);
  if (!session) return;

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { preferredLanguage: true },
  });

  res.status(200).json({
    language: user?.preferredLanguage ?? "es",
  });
});

languagePreferencesRouter.put("/language", async (req, res) => {
  const session = await requireSession(req, res);
  if (!session) return;

  const language = req.body?.language as PreferredLanguage | undefined;
  if (language !== "es" && language !== "en") {
    res.status(400).json({ error: "Language must be 'es' or 'en'." });
    return;
  }

  const user = await prisma.user.update({
    where: { id: session.user.id },
    data: { preferredLanguage: language },
    select: { preferredLanguage: true },
  });

  res.status(200).json({ language: user.preferredLanguage });
});
