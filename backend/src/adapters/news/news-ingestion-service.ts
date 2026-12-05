import { randomUUID } from "node:crypto";
import { prisma } from "../../lib/prisma.js";
import { HackerNewsAdapter } from "./hacker-news-adapter.js";
import type { NewsAdapterOptions, NewsSourceAdapter } from "./news-source-adapter.js";

export type NewsIngestionResult = {
  runId: string;
  itemsFound: number;
  itemsCreated: number;
  itemsUpdated: number;
};

export class NewsIngestionService {
  constructor(
    private readonly adapter: NewsSourceAdapter = new HackerNewsAdapter(),
  ) {}

  async ingest(options: NewsAdapterOptions = {}): Promise<NewsIngestionResult> {
    const source = await prisma.newsSource.findUnique({
      where: { slug: this.adapter.sourceSlug },
    });

    if (!source) {
      throw new Error(
        `News source "${this.adapter.sourceSlug}" is not configured.`,
      );
    }

    if (!source.active) {
      throw new Error(
        `News source "${this.adapter.sourceSlug}" is inactive.`,
      );
    }

    const run = await prisma.newsIngestionRun.create({
      data: {
        id: randomUUID(),
        sourceId: source.id,
        status: "running",
      },
    });

    try {
      const items = await this.adapter.fetchNews(options);
      let itemsCreated = 0;
      let itemsUpdated = 0;

      await prisma.$transaction(async (tx) => {
        for (const item of items) {
          const existing = await tx.newsItem.findUnique({
            where: {
              sourceId_externalId: {
                sourceId: source.id,
                externalId: item.externalId,
              },
            },
            select: { id: true },
          });

          await tx.newsItem.upsert({
            where: {
              sourceId_externalId: {
                sourceId: source.id,
                externalId: item.externalId,
              },
            },
            create: {
              id: randomUUID(),
              sourceId: source.id,
              externalId: item.externalId,
              title: item.title,
              description: item.description,
              url: item.url,
              author: item.author,
              publishedAt: item.publishedAt,
              sourceScore: item.sourceScore,
              commentCount: item.commentCount,
              rawPayload: item.rawPayload as object,
            },
            update: {
              title: item.title,
              description: item.description,
              url: item.url,
              author: item.author,
              publishedAt: item.publishedAt,
              sourceScore: item.sourceScore,
              commentCount: item.commentCount,
              rawPayload: item.rawPayload as object,
              deletedAt: null,
            },
          });

          if (existing) {
            itemsUpdated += 1;
          } else {
            itemsCreated += 1;
          }
        }
      });

      await prisma.newsIngestionRun.update({
        where: { id: run.id },
        data: {
          status: "succeeded",
          finishedAt: new Date(),
          itemsFound: items.length,
          itemsCreated,
          itemsUpdated,
          errorMessage: null,
        },
      });

      return {
        runId: run.id,
        itemsFound: items.length,
        itemsCreated,
        itemsUpdated,
      };
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unknown ingestion error.";

      await prisma.newsIngestionRun.update({
        where: { id: run.id },
        data: {
          status: "failed",
          finishedAt: new Date(),
          errorMessage: message,
        },
      });

      throw error;
    }
  }
}
