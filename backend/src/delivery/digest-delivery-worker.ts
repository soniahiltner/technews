import { randomUUID } from "node:crypto";
import { prisma } from "../lib/prisma.js";
import {
  buildDigestEmailHtml,
  buildDigestEmailText,
  type DigestTemplateItem,
} from "../lib/email/digest-email.js";
import { getDeliveryConfig } from "../config/delivery.js";
import type { DigestEmailProvider } from "./email-provider.js";
import { createNewsActionToken } from "../lib/news-action-token.js";
import { createDeliveryActionToken } from "../lib/delivery-action-token.js";
import { isDeliveryBlocked } from "../services/delivery-status.service.js";

export type DigestDeliveryWorkerResult = {
  processed: number;
  sent: number;
  retried: number;
  failed: number;
};

export class DigestDeliveryWorker {
  constructor(
    private readonly provider: DigestEmailProvider,
  ) {}

  async processPendingJobs(limit?: number): Promise<DigestDeliveryWorkerResult> {
    const config = getDeliveryConfig();
    const batchSize = limit ?? config.batchSize;
    const now = new Date();
    const lockTimeoutMs = 15 * 60 * 1000;
    const staleLockBefore = new Date(now.getTime() - lockTimeoutMs);

    const jobs = await prisma.digestDeliveryJob.findMany({
      where: {
        status: "queued",
        nextAttemptAt: { lte: now },
        OR: [
          { lockedAt: null },
          { lockedAt: { lt: staleLockBefore } },
        ],
      },
      orderBy: { nextAttemptAt: "asc" },
      take: batchSize,
    });

    let sent = 0;
    let retried = 0;
    let failed = 0;

    for (const job of jobs) {
      const locked = await prisma.digestDeliveryJob.updateMany({
        where: {
          id: job.id,
          status: "queued",
          OR: [
            { lockedAt: null },
            { lockedAt: { lt: staleLockBefore } },
          ],
        },
        data: {
          status: "processing",
          lockedAt: now,
        },
      });

      if (locked.count !== 1) continue;

      try {
        await this.processJob(job.id, config.maxAttempts, config.retryDelaysMs);
        const jobState = await prisma.digestDeliveryJob.findUnique({
          where: { id: job.id },
          select: { status: true },
        });
        if (jobState?.status === "sent") sent += 1;
        if (jobState?.status === "failed") failed += 1;
        if (jobState?.status === "queued") retried += 1;
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Unknown delivery error.";
        await prisma.digestDeliveryJob.update({
          where: { id: job.id },
          data: {
            status: "failed",
            lockedAt: null,
            lastError: message,
          },
        });
        failed += 1;
      }
    }

    return {
      processed: jobs.length,
      sent,
      retried,
      failed,
    };
  }

  private async processJob(
    jobId: string,
    maxAttempts: number,
    retryDelaysMs: number[],
  ) {
    const job = await prisma.digestDeliveryJob.findUnique({
      where: { id: jobId },
      include: {
        digest: {
          include: {
            user: true,
            items: {
              include: {
                newsItem: {
                  include: {
                    source: true,
                    summaries: true,
                  },
                },
              },
              orderBy: { position: "asc" },
            },
          },
        },
      },
    });

    if (!job) {
      throw new Error("Delivery job not found.");
    }

    const digest = job.digest;
    if (
      digest.status !== "ready" ||
      digest.user.deletedAt !== null ||
      isDeliveryBlocked(
        {
          deletedAt: digest.user.deletedAt,
          emailDeliveryStatus: digest.user.emailDeliveryStatus,
          emailDeliveryRetryAfter: digest.user.emailDeliveryRetryAfter,
        },
        new Date(),
      ) ||
      digest.items.length < 3 ||
      digest.items.length > 5 ||
      digest.user.emailVerified !== true ||
      (digest.user.digestPausedAt !== null &&
        (digest.user.digestPausedUntil === null ||
          digest.user.digestPausedUntil.getTime() > Date.now()))
    ) {
      await this.recordSkippedAttempt(job, "Digest is not ready for delivery.");
      await prisma.digestDeliveryJob.update({
        where: { id: job.id },
        data: {
          status: "failed",
          lockedAt: null,
          lastError: "Digest is not ready for delivery.",
        },
      });
      await prisma.digest.update({
        where: { id: digest.id },
        data: { status: "failed" },
      });
      throw new Error("Digest is not ready for delivery.");
    }

    const language = digest.language === "en" ? "en" : "es";
    const actionSecret =
      process.env["BETTER_AUTH_SECRET"]?.trim() ??
      process.env["NEWS_ACTION_SECRET"]?.trim();
    const actionBaseUrl =
      process.env["BETTER_AUTH_URL"]?.trim() ??
      "http://localhost:3001";
    const unsubscribeActionUrl = actionSecret
      ? `${actionBaseUrl}/api/delivery/actions/unsubscribe/${createDeliveryActionToken(
          { userId: digest.user.id, action: "unsubscribe" },
          actionSecret,
        )}`
      : undefined;
    const templateItems: DigestTemplateItem[] = digest.items.map((entry) => {
      const summary =
        entry.newsItem.summaries.find((item) => item.language === language)?.content ??
        entry.newsItem.description ??
        entry.newsItem.title;

      return {
        title: entry.newsItem.title,
        summary,
        sourceName: entry.newsItem.source.name,
        sourceUrl: entry.newsItem.source.baseUrl,
        publishedAt: entry.newsItem.publishedAt,
        originalUrl: entry.newsItem.url ?? entry.newsItem.source.baseUrl,
        relation: entry.relation,
        usefulActionUrl: actionSecret
          ? `${actionBaseUrl}/api/news-votes/actions/${createNewsActionToken(
              {
                userId: digest.user.id,
                newsItemId: entry.newsItem.id,
                action: "useful",
              },
              actionSecret,
            )}`
          : undefined,
        notUsefulActionUrl: actionSecret
          ? `${actionBaseUrl}/api/news-votes/actions/${createNewsActionToken(
              {
                userId: digest.user.id,
                newsItemId: entry.newsItem.id,
                action: "notUseful",
              },
              actionSecret,
            )}`
          : undefined,
      };
    });

    const html = buildDigestEmailHtml({
      language,
      userName: digest.user.name,
      frequency: digest.frequency,
      items: templateItems,
      unsubscribeActionUrl,
    });
    const text = buildDigestEmailText({
      language,
      userName: digest.user.name,
      frequency: digest.frequency,
      items: templateItems,
      unsubscribeActionUrl,
    });
    const subject =
      language === "en"
        ? "Your TechNews digest"
        : "Tu resumen de TechNews";

    const attemptNumber = job.attempts + 1;

    const deliveryAccount = await prisma.user.findUnique({
      where: { id: digest.userId },
      select: {
        deletedAt: true,
        digestPausedAt: true,
        digestPausedUntil: true,
        emailDeliveryStatus: true,
        emailDeliveryRetryAfter: true,
      },
    });
    if (
      !deliveryAccount ||
      isDeliveryBlocked(deliveryAccount, new Date()) ||
      (deliveryAccount.digestPausedAt !== null &&
        (deliveryAccount.digestPausedUntil === null ||
          deliveryAccount.digestPausedUntil.getTime() > Date.now()))
    ) {
      await this.recordSkippedAttempt(
        job,
        "Digest is not ready for delivery.",
      );
      await prisma.digestDeliveryJob.update({
        where: { id: job.id },
        data: {
          status: "failed",
          lockedAt: null,
          lastError: "Account deletion or pause requested.",
        },
      });
      await prisma.digest.update({
        where: { id: digest.id },
        data: { status: "failed" },
      });
      throw new Error("Digest is not ready for delivery.");
    }

    try {
      const providerResult = await this.provider.send({
        to: digest.user.email,
        subject,
        html,
        text,
      });

      await prisma.$transaction(async (tx) => {
        await tx.digestDeliveryAttempt.create({
          data: {
            id: randomUUID(),
            digestId: digest.id,
            digestDeliveryJobId: job.id,
            attemptNumber,
            status: "sent",
            providerMessageId: providerResult.providerMessageId,
          },
        });
        await tx.digestDeliveryJob.update({
          where: { id: job.id },
          data: {
            status: "sent",
            attempts: attemptNumber,
            lockedAt: null,
            lastError: null,
          },
        });
        await tx.digest.update({
          where: { id: digest.id },
          data: {
            status: "sent",
            sentAt: new Date(),
          },
        });
        await tx.newsDelivery.createMany({
          data: digest.items.map((entry) => ({
            id: randomUUID(),
            digestId: digest.id,
            userId: digest.userId,
            newsItemId: entry.newsItemId,
            status: "sent" as const,
            frequency: digest.frequency,
            sentAt: new Date(),
          })),
          skipDuplicates: true,
        });
      });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unknown delivery error.";
      await prisma.digestDeliveryAttempt.create({
        data: {
          id: randomUUID(),
          digestId: digest.id,
          digestDeliveryJobId: job.id,
          attemptNumber,
          status: "failed",
          errorMessage: message,
        },
      });

      if (attemptNumber >= maxAttempts) {
        await prisma.$transaction(async (tx) => {
          await tx.digestDeliveryJob.update({
            where: { id: job.id },
            data: {
              status: "failed",
              attempts: attemptNumber,
              lockedAt: null,
              lastError: message,
            },
          });
          await tx.digest.update({
            where: { id: digest.id },
            data: { status: "failed" },
          });
          await tx.newsDelivery.updateMany({
            where: {
              digestId: digest.id,
              userId: digest.userId,
              status: "pending",
            },
            data: { status: "failed" },
          });
        });
      } else {
        const delayIndex = Math.min(
          attemptNumber - 1,
          retryDelaysMs.length - 1,
        );
        const delay = retryDelaysMs[delayIndex] ?? retryDelaysMs.at(-1) ?? 60000;
        await prisma.digestDeliveryJob.update({
          where: { id: job.id },
          data: {
            status: "queued",
            attempts: attemptNumber,
            lockedAt: null,
            nextAttemptAt: new Date(Date.now() + delay),
            lastError: message,
          },
        });
      }
    }
  }

  private async recordSkippedAttempt(
    job: { id: string; digestId: string; attempts: number },
    errorMessage: string,
  ) {
    await prisma.digestDeliveryAttempt.create({
      data: {
        id: randomUUID(),
        digestId: job.digestId,
        digestDeliveryJobId: job.id,
        attemptNumber: job.attempts + 1,
        status: "failed",
        errorMessage,
      },
    });
  }
}
