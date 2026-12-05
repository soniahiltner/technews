import { afterEach, describe, expect, it, vi } from "vitest";
import { OpenAiCompatibleSummaryProvider } from "./openai-compatible-summary-provider.js";

describe("OpenAiCompatibleSummaryProvider", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("returns a valid short summary for Spanish", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            choices: [
              {
                message: {
                  content: "Una biblioteca publica una actualización técnica.",
                },
              },
            ],
          }),
          { status: 200 },
        ),
      ),
    );

    const provider = new OpenAiCompatibleSummaryProvider({
      apiKey: "test-key",
      baseUrl: "https://api.example.com/v1",
      model: "test-model",
      timeoutMs: 1000,
      maxOutputChars: 500,
    });

    await expect(
      provider.generate({
        title: "Release técnico",
        description: "Nueva versión de una biblioteca.",
        url: "https://example.com/news",
        language: "es",
      }),
    ).resolves.toMatchObject({
      content: "Una biblioteca publica una actualización técnica.",
      model: "test-model",
    });
  });

  it("rejects an empty provider response", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            choices: [{ message: { content: "  " } }],
          }),
          { status: 200 },
        ),
      ),
    );

    const provider = new OpenAiCompatibleSummaryProvider({
      apiKey: "test-key",
      baseUrl: "https://api.example.com/v1",
      model: "test-model",
      timeoutMs: 1000,
      maxOutputChars: 500,
    });

    await expect(
      provider.generate({
        title: "Release",
        description: "Description",
        url: "https://example.com/news",
        language: "en",
      }),
    ).rejects.toThrow("empty summary");
  });

  it("rejects summaries over the configured limit", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            choices: [
              {
                message: {
                  content: "A".repeat(501),
                },
              },
            ],
          }),
          { status: 200 },
        ),
      ),
    );

    const provider = new OpenAiCompatibleSummaryProvider({
      apiKey: "test-key",
      baseUrl: "https://api.example.com/v1",
      model: "test-model",
      timeoutMs: 1000,
      maxOutputChars: 500,
    });

    await expect(
      provider.generate({
        title: "Release",
        description: "Description",
        url: "https://example.com/news",
        language: "en",
      }),
    ).rejects.toThrow("output limit");
  });
});
