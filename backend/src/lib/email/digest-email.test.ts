import { describe, expect, it } from "vitest";
import {
  buildDigestEmailHtml,
  buildDigestEmailText,
  type DigestTemplateParams,
} from "./digest-email.js";

const params: DigestTemplateParams = {
  language: "es",
  userName: "Dana",
  frequency: "daily",
  unsubscribeActionUrl: "https://technews.dev/unsub/token-1",
  items: [
    {
      title: "Una noticia <segura>",
      summary: "Resumen con & contenido.",
      sourceName: "Hacker News",
      sourceUrl: "https://news.ycombinator.com/",
      publishedAt: new Date("2026-12-05T12:30:00Z"),
      originalUrl: "https://example.com/story?x=1&y=2",
      relation: "direct",
    },
  ],
};

describe("digest email templates", () => {
  it("renders Spanish HTML with source, date, relation and escaped content", () => {
    const html = buildDigestEmailHtml(params);

    expect(html).toContain("<!doctype html>");
    expect(html).toContain('lang="es"');
    expect(html).toContain("Dana");
    expect(html).toContain("Una noticia &lt;segura&gt;");
    expect(html).toContain("Resumen con &amp; contenido.");
    expect(html).toContain("Hacker News");
    expect(html).toContain("Directa");
    expect(html).toContain("https://example.com/story?x=1&amp;y=2");
    expect(html).toContain("Darme de baja del resumen");
  });

  it("renders English text without HTML markup", () => {
    const text = buildDigestEmailText({
      ...params,
      language: "en",
      frequency: "weekly",
      items: [{ ...params.items[0]!, relation: "related" }],
    });

    expect(text).toContain("Your TechNews digest");
    expect(text).toContain("Weekly");
    expect(text).toContain("Related");
    expect(text).toContain("Hacker News");
    expect(text).toContain("https://example.com/story?x=1&y=2");
    expect(text).toContain("Unsubscribe from digest");
    expect(text).not.toContain("<table");
  });

  it("omits unsafe original links", () => {
    const html = buildDigestEmailHtml({
      ...params,
      items: [
        {
          ...params.items[0]!,
          originalUrl: "javascript:alert(1)",
        },
      ],
    });

    expect(html).not.toContain('href="javascript:');
  });
});
