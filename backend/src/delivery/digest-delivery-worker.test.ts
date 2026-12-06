import { describe, expect, it, vi } from "vitest";
import type { DigestEmailProvider } from "./email-provider";

describe("digest delivery worker contract", () => {
  it("accepts a fake provider for success", async () => {
    const provider: DigestEmailProvider = {
      send: vi.fn(async () => ({ providerMessageId: "provider-1" })),
    };

    await expect(
      provider.send({
        to: "reader@example.com",
        subject: "Digest",
        html: "<p>Digest</p>",
        text: "Digest",
      }),
    ).resolves.toEqual({ providerMessageId: "provider-1" });
  });

  it("allows a fake provider to represent failure", async () => {
    const provider: DigestEmailProvider = {
      send: vi.fn(async () => {
        throw new Error("Temporary provider failure");
      }),
    };

    await expect(
      provider.send({
        to: "reader@example.com",
        subject: "Digest",
        html: "<p>Digest</p>",
        text: "Digest",
      }),
    ).rejects.toThrow("Temporary provider failure");
  });
});
