import { randomUUID } from "node:crypto";
import { prisma } from "../lib/prisma.js";
import { NewsSelectionService } from "../services/news-selection-service.js";
import { isDeliveryBlocked } from "../services/delivery-status.service.js";

export type DigestFrequency = "daily" | "weekly" | "monthly";

export type DigestSchedulerResult = {
  planned: number;
  skipped: number;
};

export function calculateNextDigestAt(
  frequency: DigestFrequency,
  now: Date,
  baseline: Date,
): Date {
  const intervalDays =
    frequency === "daily"
      ? 1
      : frequency === "weekly"
        ? 7
        : 30;
  const intervalMs = intervalDays * 24 * 60 * 60 * 1000;
  let dueAt = new Date(baseline.getTime() + intervalMs);

  while (dueAt.getTime() < now.getTime()) {
    dueAt = new Date(dueAt.getTime() + intervalMs);
  }

  return dueAt;
}

export function isDigestDue(
  frequency: DigestFrequency,
  now: Date,
  baseline: Date,
) {
  const intervalDays =
    frequency === "daily"
      ? 1
      : frequency === "weekly"
        ? 7
        : 30;
  const dueAt = baseline.getTime() + intervalDays * 24 * 60 * 60 * 1000;
  return now.getTime() >= dueAt;
}

export class DigestSchedulerService {
  constructor(
    private readonly selectionService = new NewsSelectionService(),
  ) {}

  async planDueDigests(now = new Date()): Promise<DigestSchedulerResult> {
    const users = await prisma.user.findMany({
      where: {
        emailVerified: true,
        onboardingCompletedAt: { not: null },
        deletedAt: null,
      },
      select: {
        id: true,
        onboardingCompletedAt: true,
        digestFrequency: true,
        digestPausedAt: true,
        digestPausedUntil: true,
        deletedAt: true,
        emailDeliveryStatus: true,
        emailDeliveryRetryAfter: true,
      },
    });

    let planned = 0;
    let skipped = 0;

    for (const user of users) {
      if (
        isDeliveryBlocked(user, now) ||
        (user.digestPausedAt !== null &&
          (user.digestPausedUntil === null ||
            user.digestPausedUntil.getTime() > now.getTime()))
      ) {
        skipped += 1;
        continue;
      }

      const pendingDigest = await prisma.digest.findFirst({
        where: {
          userId: user.id,
          status: { in: ["draft", "ready"] },
        },
        select: { id: true },
      });
      if (pendingDigest) {
        skipped += 1;
        continue;
      }

      const lastSentDigest = await prisma.digest.findFirst({
        where: {
          userId: user.id,
          status: "sent",
          sentAt: { not: null },
        },
        orderBy: { sentAt: "desc" },
        select: { sentAt: true },
      });
      const baseline =
        lastSentDigest?.sentAt ?? user.onboardingCompletedAt ?? now;

      if (!isDigestDue(user.digestFrequency, now, baseline)) {
        skipped += 1;
        continue;
      }

      const ranked = await this.selectionService.selectForUser(user.id, {
        now,
        limit: 5,
      });
      if (ranked.length < 3) {
        skipped += 1;
        continue;
      }

      const selectedItems = await prisma.newsItem.findMany({
        where: {
          id: { in: ranked.map((item) => item.newsItemId) },
        },
        select: { id: true },
      });
      if (selectedItems.length !== ranked.length) {
        skipped += 1;
        continue;
      }

      await prisma.$transaction(async (tx) => {
        const digest = await tx.digest.create({
          data: {
            id: randomUUID(),
            userId: user.id,
            status: "ready",
            language: await getUserLanguage(user.id),
            frequency: user.digestFrequency,
            scheduledAt: now,
          },
        });

        await tx.digestNewsItem.createMany({
          data: ranked.map((item, index) => ({
            digestId: digest.id,
            newsItemId: item.newsItemId,
            position: index,
            relation: item.relation,
          })),
        });

        await tx.digestDeliveryJob.create({
          data: {
            id: randomUUID(),
            digestId: digest.id,
            status: "queued",
            maxAttempts: 3,
            nextAttemptAt: now,
          },
        });
      });

      planned += 1;
    }

    return { planned, skipped };
  }
}

async function getUserLanguage(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { preferredLanguage: true },
  });
  return user?.preferredLanguage ?? "es";
}
