import { randomUUID } from "node:crypto";
import { prisma } from "../../lib/prisma.js";
import { HackerNewsAdapter } from "./hacker-news-adapter.js";
import type { NewsAdapterOptions, NewsSourceAdapter } from "./news-source-adapter.js";
import { getLlmConfig } from "../../config/llm.js";
import { OpenAiCompatibleSummaryProvider } from "../../enrichment/openai-compatible-summary-provider.js";
import { NewsEnrichmentService } from "../../enrichment/news-enrichment-service.js";

export type NewsIngestionResult = {
  runId: string;
  itemsFound: number;
  itemsCreated: number;
  itemsUpdated: number;
};

export type NewsIngestionBatchResult = {
  results: NewsIngestionResult[];
  failures: Array<{ sourceSlug: string; error: string }>;
};

type NewsItemTransaction = {
  newsItem: {
    findUnique(args: {
      where: { sourceId_externalId: { sourceId: string; externalId: string } };
      select: { id: true };
    }): Promise<{ id: string } | null>;
    upsert(args: {
      where: { sourceId_externalId: { sourceId: string; externalId: string } };
      create: Record<string, unknown>;
      update: Record<string, unknown>;
    }): Promise<{ id: string }>;
  };
};

export type NewsIngestionPrisma = {
  newsSource: {
    findUnique(args: {
      where: { slug: string };
    }): Promise<{ id: string; slug: string; active: boolean } | null>;
  };
  newsItem: {
    findUnique(args: {
      where: { sourceId_externalId: { sourceId: string; externalId: string } };
      select: { id: true };
    }): Promise<{ id: string } | null>;
  };
  newsIngestionRun: {
    create(args: {
      data: {
        id: string;
        sourceId: string;
        status: "running";
      };
    }): Promise<{ id: string }>;
    update(args: {
      where: { id: string };
      data: Record<string, unknown>;
    }): Promise<unknown>;
  };
  $transaction<T>(
    callback: (tx: NewsItemTransaction) => Promise<T>,
  ): Promise<T>;
};

export class NewsIngestionService {
  constructor(
    private readonly adapter: NewsSourceAdapter = new HackerNewsAdapter(),
    private readonly db: NewsIngestionPrisma = prisma as unknown as NewsIngestionPrisma,
  ) {}

  private async enrichPersistedNewsItem(input: {
    newsItemId: string;
    title: string;
    description: string | null;
    url: string;
  }) {
    try {
      const config = getLlmConfig();
      const provider = config.apiKey
        ? new OpenAiCompatibleSummaryProvider({
            apiKey: config.apiKey,
            baseUrl: config.baseUrl,
            model: config.model,
            timeoutMs: config.timeoutMs,
            maxOutputChars: config.maxOutputChars,
          })
        : null;
      const service = new NewsEnrichmentService(provider);
      await service.enrichNewsItem(input);
    } catch (error) {
      console.error("Failed to enrich ingested news item", input.newsItemId, error);
    }
  }

  async ingest(options: NewsAdapterOptions = {}): Promise<NewsIngestionResult> {
    const source = await this.db.newsSource.findUnique({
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

    const run = await this.db.newsIngestionRun.create({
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

      await this.db.$transaction(async (tx) => {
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

          const persistedItem = await tx.newsItem.upsert({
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

      for (const item of items) {
        const persistedItem = await this.db.newsItem?.findUnique?.({
          where: {
            sourceId_externalId: {
              sourceId: source.id,
              externalId: item.externalId,
            },
          },
          select: { id: true },
        });

        if (!persistedItem) continue;

        await this.enrichPersistedNewsItem({
          newsItemId: persistedItem.id,
          title: item.title,
          description: item.description,
          url: item.url,
        });
      }

      await this.db.newsIngestionRun.update({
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

      await this.db.newsIngestionRun.update({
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

  async ingestSources(
    adapters: NewsSourceAdapter[],
    options: NewsAdapterOptions = {},
  ): Promise<NewsIngestionBatchResult> {
    const results: NewsIngestionResult[] = [];
    const failures: NewsIngestionBatchResult["failures"] = [];

    for (const adapter of adapters) {
      const sourceService = new NewsIngestionService(adapter, this.db);
      try {
        results.push(await sourceService.ingest(options));
      } catch (error) {
        failures.push({
          sourceSlug: adapter.sourceSlug,
          error:
            error instanceof Error
              ? error.message
              : "Unknown ingestion error.",
        });
      }
    }

    return { results, failures };
  }
}
