import type { Request, Response } from "express";
import { prisma } from "../../lib/prisma.js";
import { getAuthenticatedUserId } from "../../middleware/require-session.js";
import { deliveryPreferencesUpdateSchema } from "../../schemas/delivery-preferences.js";
import { calculateNextDigestAt } from "../../delivery/digest-scheduler.js";
import { applyDeliveryEvent, isDeliveryBlocked } from "../../services/delivery-status.service.js";
import { getDigestSchedulerConfig } from "../../config/digest-scheduler.js";

const { deliveryHour, timezone } = getDigestSchedulerConfig();

export async function getDeliveryPreferences(_req: Request, res: Response) {
  const userId = getAuthenticatedUserId(res);
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      digestFrequency: true,
      digestPausedAt: true,
      digestPausedUntil: true,
      onboardingCompletedAt: true,
      deletedAt: true,
      emailDeliveryStatus: true,
      emailDeliveryRetryAfter: true,
    },
  });

  if (!user) {
    throw new Error("User not found.");
  }

  const isPaused =
    user.digestPausedAt !== null &&
    (user.digestPausedUntil === null ||
      user.digestPausedUntil.getTime() > Date.now());

  const deliveryBlocked = isDeliveryBlocked(user, new Date());
  let nextDeliveryAt: Date | null = null;
  if (!isPaused && !deliveryBlocked) {
    const lastSentDigest = await prisma.digest.findFirst({
      where: {
        userId,
        status: "sent",
        sentAt: { not: null },
      },
      orderBy: { sentAt: "desc" },
      select: { sentAt: true },
    });
    const baseline =
      lastSentDigest?.sentAt ??
      user.onboardingCompletedAt ??
      new Date();
    nextDeliveryAt = calculateNextDigestAt(
      user.digestFrequency,
      new Date(),
      baseline,
      deliveryHour,
      timezone,
    );
  }

  res.status(200).json({
    frequency: user.digestFrequency,
    isPaused,
    pausedAt: user.digestPausedAt,
    pausedUntil: user.digestPausedUntil,
    deliveryStatus: user.emailDeliveryStatus,
    deliveryRetryAfter: user.emailDeliveryRetryAfter,
    nextDeliveryAt,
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
      onboardingCompletedAt: true,
      deletedAt: true,
      emailDeliveryStatus: true,
      emailDeliveryRetryAfter: true,
    },
  });

  const isPaused =
    user.digestPausedAt !== null &&
    (user.digestPausedUntil === null ||
      user.digestPausedUntil.getTime() > now.getTime());

  const deliveryBlocked = isDeliveryBlocked(user, now);
  let nextDeliveryAt: Date | null = null;
  if (!isPaused && !deliveryBlocked) {
    const lastSentDigest = await prisma.digest.findFirst({
      where: {
        userId,
        status: "sent",
        sentAt: { not: null },
      },
      orderBy: { sentAt: "desc" },
      select: { sentAt: true },
    });
    const baseline =
      lastSentDigest?.sentAt ??
      user.onboardingCompletedAt ??
      now;
    nextDeliveryAt = calculateNextDigestAt(
      user.digestFrequency,
      now,
      baseline,
      deliveryHour,
      timezone,
    );
  }

  res.status(200).json({
    frequency: user.digestFrequency,
    isPaused,
    pausedAt: user.digestPausedAt,
    pausedUntil: user.digestPausedUntil,
    deliveryStatus: user.emailDeliveryStatus,
    deliveryRetryAfter: user.emailDeliveryRetryAfter,
    nextDeliveryAt,
  });
}

export async function reactivateDeliveryFromProfile(_req: Request, res: Response) {
  const userId = getAuthenticatedUserId(res);
  await applyDeliveryEvent({
    userId,
    type: "resubscribe",
    occurredAt: new Date(),
    payload: { source: "preferences" },
  });
  await prisma.user.update({
    where: { id: userId },
    data: {
      digestPausedAt: null,
      digestPausedUntil: null,
    },
  });
  res.status(200).json({ active: true });
}
