import type { Request, Response } from "express";
import { prisma } from "../../lib/prisma.js";
import { languagePreferencesUpdateSchema } from "../../schemas/preferences.js";
import { getAuthenticatedUserId } from "../../middleware/require-session.js";

export async function getLanguagePreference(_req: Request, res: Response) {
  const userId = getAuthenticatedUserId(res);
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { preferredLanguage: true },
  });

  res.status(200).json({
    language: user?.preferredLanguage ?? "es",
  });
}

export async function updateLanguagePreference(req: Request, res: Response) {
  const userId = getAuthenticatedUserId(res);
  const { language } = languagePreferencesUpdateSchema.parse(req.body);

  const user = await prisma.user.update({
    where: { id: userId },
    data: { preferredLanguage: language },
    select: { preferredLanguage: true },
  });

  res.status(200).json({ language: user.preferredLanguage });
}
