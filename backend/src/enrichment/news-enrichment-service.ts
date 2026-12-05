import { createHash, randomUUID } from "node:crypto";
import { prisma } from "../lib/prisma.js";
import type { NewsSummaryProvider, SummaryLanguage } from "./news-summary-provider.js";

export type NewsEnrichmentPrisma = {
  newsSummary: {
    findUnique(args: unknown): Promise<{
      sourceFingerprint: string;
      status: "pending" | "succeeded" | "failed" | "fallback";
    } | null>;
    upsert(args: unknown): Promise<unknown>;
    update(args: unknown): Promise<unknown>;
  };
};

type EnrichNewsItemInput = {
  newsItemId: string;
  title: string;
  description: string | null;
  url: string;
};

export class NewsEnrichmentService {
  constructor(
    private readonly provider: NewsSummaryProvider | null,
    private readonly db: NewsEnrichmentPrisma = prisma as unknown as NewsEnrichmentPrisma,
  ) {}

  async enrichNewsItem(input: EnrichNewsItemInput) {
    const fingerprint = createHash("sha256")
      .update(
        JSON.stringify({
          title: input.title.trim(),
          description: input.description?.trim() ?? null,
        }),
      )
      .digest("hex");
    const languages: SummaryLanguage[] = ["es", "en"];

    for (const language of languages) {
      const existing = await this.db.newsSummary.findUnique({
        where: {
          newsItemId_language: {
            newsItemId: input.newsItemId,
            language,
          },
        },
      });

      if (
        existing &&
        existing.sourceFingerprint === fingerprint &&
        (existing.status === "succeeded" ||
          existing.status === "fallback")
      ) {
        continue;
      }

      await this.db.newsSummary.upsert({
        where: {
          newsItemId_language: {
            newsItemId: input.newsItemId,
            language,
          },
        },
        create: {
          id: randomUUID(),
          newsItemId: input.newsItemId,
          language,
          status: "pending",
          sourceFingerprint: fingerprint,
        },
        update: {
          status: "pending",
          content: null,
          errorMessage: null,
          sourceFingerprint: fingerprint,
        },
      });

      if (!this.provider) {
        await this.persistFallback(
          input,
          language,
          fingerprint,
          "LLM provider is not configured.",
        );
        continue;
      }

      try {
        const result = await this.provider.generate({
          title: input.title,
          description: input.description,
          url: input.url,
          language,
        });

        await this.db.newsSummary.update({
          where: {
            newsItemId_language: {
              newsItemId: input.newsItemId,
              language,
            },
          },
          data: {
            status: "succeeded",
            content: result.content,
            provider: this.provider.provider,
            model: result.model,
            sourceFingerprint: fingerprint,
            errorMessage: null,
          },
        });
      } catch (error) {
        await this.persistFallback(
          input,
          language,
          fingerprint,
          error instanceof Error ? error.message : "Unknown summary error.",
        );
      }
    }
  }

  private async persistFallback(
    input: EnrichNewsItemInput,
    language: SummaryLanguage,
    fingerprint: string,
    errorMessage: string,
  ) {
    const fallback =
      input.description?.trim() ||
      input.title.trim();

    await this.db.newsSummary.update({
      where: {
        newsItemId_language: {
          newsItemId: input.newsItemId,
          language,
        },
      },
      data: {
        status: "fallback",
        content: fallback,
        provider: this.provider?.provider ?? null,
        model: null,
        sourceFingerprint: fingerprint,
        errorMessage,
      },
    });
  }
}
