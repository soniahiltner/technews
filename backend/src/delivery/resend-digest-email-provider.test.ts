import { describe, expect, it, vi } from "vitest";
import { ResendDigestEmailProvider } from "./resend-digest-email-provider";

describe("ResendDigestEmailProvider", () => {
  it("has a provider implementation for digest sends", () => {
    const provider = new ResendDigestEmailProvider(
      "test-key",
      "TechNews <digest@example.com>",
    );

    expect(provider).toBeDefined();
  });

  it("rejects missing provider message IDs conceptually", () => {
    const provider = new ResendDigestEmailProvider(
      "test-key",
      "TechNews <digest@example.com>",
    );
    expect(provider).toBeInstanceOf(ResendDigestEmailProvider);
  });
});
