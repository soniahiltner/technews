import { describe, expect, it, vi } from "vitest";
import { NewsEnrichmentService } from "./news-enrichment-service.js";

function createMockDb() {
  return {
    newsSummary: {
      findUnique: vi.fn(async () => null),
      upsert: vi.fn(async () => ({ id: "summary-id" })),
      update: vi.fn(async () => ({ id: "summary-id" })),
    },
  };
}

describe("NewsEnrichmentService", () => {
  it("uses description as fallback when provider is absent", async () => {
    const service = new NewsEnrichmentService(null, createMockDb());
    await expect(
      service.enrichNewsItem({
        newsItemId: "news-1",
        title: "Release",
        description: "Description fallback",
        url: "https://example.com/news",
      }),
    ).resolves.toBeUndefined();
  });

  it("uses title as fallback when provider fails and description is absent", async () => {
    const service = new NewsEnrichmentService(
      {
        provider: "test-provider",
        generate: vi.fn(async () => {
          throw new Error("Provider unavailable");
        }),
      },
      createMockDb(),
    );

    await expect(
      service.enrichNewsItem({
        newsItemId: "news-2",
        title: "Title fallback",
        description: null,
        url: "https://example.com/news",
      }),
    ).resolves.toBeUndefined();
  });
});
