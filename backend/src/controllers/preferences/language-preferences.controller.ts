import type { Request, Response } from "express";
import { prisma } from "../../lib/prisma.js";

type PreferredLanguage = "es" | "en";

function getAuthenticatedUserId(res: Response) {
  return typeof res.locals.authenticatedUserId === "string"
    ? res.locals.authenticatedUserId
    : null;
}

export async function getLanguagePreference(_req: Request, res: Response) {
  const userId = getAuthenticatedUserId(res);
  if (!userId) {
    res.status(401).json({ error: "Authentication required." });
    return;
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { preferredLanguage: true },
    });

    res.status(200).json({
      language: user?.preferredLanguage ?? "es",
    });
  } catch (error) {
    console.error("Failed to load language preference", error);
    res.status(500).json({ error: "Could not load language preference." });
  }
}

export async function updateLanguagePreference(req: Request, res: Response) {
  const userId = getAuthenticatedUserId(res);
  if (!userId) {
    res.status(401).json({ error: "Authentication required." });
    return;
  }

  const language = req.body?.language as PreferredLanguage | undefined;
  if (language !== "es" && language !== "en") {
    res.status(400).json({ error: "Language must be 'es' or 'en'." });
    return;
  }

  try {
    const user = await prisma.user.update({
      where: { id: userId },
      data: { preferredLanguage: language },
      select: { preferredLanguage: true },
    });

    res.status(200).json({ language: user.preferredLanguage });
  } catch (error) {
    console.error("Failed to update language preference", error);
    res.status(500).json({ error: "Could not update language preference." });
  }
}
