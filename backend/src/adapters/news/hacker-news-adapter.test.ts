import { afterEach, describe, expect, it, vi } from "vitest";
import { HackerNewsAdapter } from "./hacker-news-adapter.js";

describe("HackerNewsAdapter", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("parses top stories and normalizes valid items", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValueOnce(
          new Response(JSON.stringify([101, 102]), { status: 200 }),
        )
        .mockResolvedValueOnce(
          new Response(
            JSON.stringify({
              id: 101,
              type: "story",
              by: "alice",
              time: 1700000000,
              title: "Valid story",
              url: "https://example.com/story",
              score: 42,
              descendants: 7,
              text: "<p>Ask text</p>",
            }),
            { status: 200 },
          ),
        )
        .mockResolvedValueOnce(
          new Response(
            JSON.stringify({
              id: 102,
              type: "story",
              by: "bob",
              time: 1700000100,
              title: "HN fallback",
              text: null,
              score: 10,
            }),
            { status: 200 },
          ),
        ),
    );

    const items = await new HackerNewsAdapter(
      "https://hacker-news.firebaseio.com/v0",
    ).fetchNews({ limit: 2 });

    expect(items).toHaveLength(2);
    expect(items[0]).toMatchObject({
      externalId: "101",
      title: "Valid story",
      url: "https://example.com/story",
      author: "alice",
      sourceScore: 42,
      commentCount: 7,
      description: "<p>Ask text</p>",
    });
    expect(items[1]?.url).toBe(
      "https://news.ycombinator.com/item?id=102",
    );
  });

  it("skips deleted, dead and non-story items", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValueOnce(
          new Response(JSON.stringify([201, 202, 203]), { status: 200 }),
        )
        .mockResolvedValueOnce(
          new Response(
            JSON.stringify({ id: 201, type: "story", title: "", time: 1700000000 }),
            { status: 200 },
          ),
        )
        .mockResolvedValueOnce(
          new Response(
            JSON.stringify({
              id: 202,
              type: "story",
              title: "Deleted",
              time: 1700000000,
              deleted: true,
            }),
            { status: 200 },
          ),
        )
        .mockResolvedValueOnce(
          new Response(
            JSON.stringify({
              id: 203,
              type: "comment",
              title: "Comment",
              time: 1700000000,
            }),
            { status: 200 },
          ),
        ),
    );

    const items = await new HackerNewsAdapter().fetchNews({ limit: 3 });

    expect(items).toEqual([]);
  });

  it("throws on unsuccessful API responses", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(new Response("Unavailable", { status: 503 })),
    );

    await expect(new HackerNewsAdapter().fetchNews()).rejects.toThrow(
      "status 503",
    );
  });
});
