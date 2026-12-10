import { randomUUID } from "node:crypto";
import { prisma } from "../lib/prisma.js";
import { NewsSelectionService } from "../services/news-selection-service.js";
import { isDeliveryBlocked } from "../services/delivery-status.service.js";

export type DigestFrequency = "daily" | "weekly" | "monthly";

export type DigestSchedulerResult = {
  planned: number;
  skipped: number;
};

const DEFAULT_DELIVERY_HOUR = 8;
const DEFAULT_DELIVERY_TIMEZONE = "UTC";

function intervalDaysForFrequency(frequency: DigestFrequency) {
  return frequency === "daily" ? 1 : frequency === "weekly" ? 7 : 30;
}

function getLocalDateParts(date: Date, timeZone: string) {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  });
  const parts = formatter.formatToParts(date);
  const getPart = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((part) => part.type === type)?.value);

  return {
    year: getPart("year"),
    month: getPart("month"),
    day: getPart("day"),
  };
}

function addDaysToLocalDate(
  year: number,
  month: number,
  day: number,
  days: number,
) {
  const localDate = new Date(Date.UTC(year, month - 1, day));
  localDate.setUTCDate(localDate.getUTCDate() + days);
  return {
    year: localDate.getUTCFullYear(),
    month: localDate.getUTCMonth() + 1,
    day: localDate.getUTCDate(),
  };
}

function getTimeZoneOffsetMinutes(date: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    timeZoneName: "shortOffset",
  }).formatToParts(date);
  const offsetText = parts.find((part) => part.type === "timeZoneName")?.value;
  const match = offsetText?.match(/^GMT([+-])(\d{1,2})(?::(\d{2}))?$/);

  if (!match) return 0;

  const sign = match[1] === "-" ? -1 : 1;
  const hours = Number(match[2]);
  const minutes = Number(match[3] ?? "0");
  return sign * (hours * 60 + minutes);
}

function createDateAtLocalHour(
  year: number,
  month: number,
  day: number,
  hour: number,
  timeZone: string,
) {
  let date = new Date(Date.UTC(year, month - 1, day, hour, 0, 0, 0));

  for (let attempt = 0; attempt < 3; attempt += 1) {
    const offsetMinutes = getTimeZoneOffsetMinutes(date, timeZone);
    const utcMs =
      Date.UTC(year, month - 1, day, hour, 0, 0, 0) - offsetMinutes * 60_000;
    if (utcMs === date.getTime()) {
      return date;
    }
    date = new Date(utcMs);
  }

  return date;
}

function addIntervalAtLocalHour(
  date: Date,
  intervalDays: number,
  hour: number,
  timeZone: string,
) {
  const localDate = getLocalDateParts(date, timeZone);
  const nextDate = addDaysToLocalDate(
    localDate.year,
    localDate.month,
    localDate.day,
    intervalDays,
  );
  return createDateAtLocalHour(
    nextDate.year,
    nextDate.month,
    nextDate.day,
    hour,
    timeZone,
  );
}

export function calculateNextDigestAt(
  frequency: DigestFrequency,
  now: Date,
  baseline: Date,
  deliveryHour = DEFAULT_DELIVERY_HOUR,
  deliveryTimezone = DEFAULT_DELIVERY_TIMEZONE,
): Date {
  const intervalDays = intervalDaysForFrequency(frequency);
  let dueAt = addIntervalAtLocalHour(
    baseline,
    intervalDays,
    deliveryHour,
    deliveryTimezone,
  );

  while (dueAt.getTime() < now.getTime()) {
    dueAt = addIntervalAtLocalHour(
      dueAt,
      intervalDays,
      deliveryHour,
      deliveryTimezone,
    );
  }

  return dueAt;
}

export function isDigestDue(
  frequency: DigestFrequency,
  now: Date,
  baseline: Date,
  deliveryHour = DEFAULT_DELIVERY_HOUR,
  deliveryTimezone = DEFAULT_DELIVERY_TIMEZONE,
) {
  const intervalDays = intervalDaysForFrequency(frequency);
  const dueAt = addIntervalAtLocalHour(
    baseline,
    intervalDays,
    deliveryHour,
    deliveryTimezone,
  );
  return now.getTime() >= dueAt.getTime();
}

export class DigestSchedulerService {
  constructor(
    private readonly selectionService = new NewsSelectionService(),
    private readonly deliveryHour = DEFAULT_DELIVERY_HOUR,
    private readonly deliveryTimezone = DEFAULT_DELIVERY_TIMEZONE,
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

      if (
        !isDigestDue(
          user.digestFrequency,
          now,
          baseline,
          this.deliveryHour,
          this.deliveryTimezone,
        )
      ) {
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
