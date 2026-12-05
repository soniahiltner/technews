import type { Request, Response } from "express";
import { prisma } from "../../lib/prisma.js";
import { getAuthenticatedUserId } from "../../middleware/require-session.js";
import { deliveryPreferencesUpdateSchema } from "../../schemas/delivery-preferences.js";

export async function getDeliveryPreferences(_req: Request, res: Response) {
  const userId = getAuthenticatedUserId(res);
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      digestFrequency: true,
      digestPausedAt: true,
      digestPausedUntil: true,
    },
  });

  if (!user) {
    throw new Error("User not found.");
  }

  const isPaused =
    user.digestPausedAt !== null &&
    (user.digestPausedUntil === null ||
      user.digestPausedUntil.getTime() > Date.now());

  res.status(200).json({
    frequency: user.digestFrequency,
    isPaused,
    pausedAt: user.digestPausedAt,
    pausedUntil: user.digestPausedUntil,
  });
}

export async function updateDeliveryPreferences(req: Request, res: Response) {
  const userId = getAuthenticatedUserId(res);
  const values = deliveryPreferencesUpdateSchema.parse(req.body);

  const now = new Date();
  const isPausing = values.pausedUntil !== null;

  const user = await prisma.user.update({
    where: { id: userId },
    data: {
      digestFrequency: values.frequency,
      digestPausedAt: isPausing ? now : null,
      digestPausedUntil: values.pausedUntil,
    },
    select: {
      digestFrequency: true,
      digestPausedAt: true,
      digestPausedUntil: true,
    },
  });

  res.status(200).json({
    frequency: user.digestFrequency,
    isPaused:
      user.digestPausedAt !== null &&
      (user.digestPausedUntil === null ||
        user.digestPausedUntil.getTime() > Date.now()),
    pausedAt: user.digestPausedAt,
    pausedUntil: user.digestPausedUntil,
  });
}
