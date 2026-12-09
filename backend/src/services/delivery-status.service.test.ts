import { describe, expect, it } from "vitest";
import { isDeliveryBlocked } from "./delivery-status.service.js";

describe("delivery status", () => {
  const now = new Date("2026-12-09T12:00:00Z");

  it("blocks permanently bounced users", () => {
    expect(
      isDeliveryBlocked({
        deletedAt: null,
        emailDeliveryStatus: "permanentBounced",
        emailDeliveryRetryAfter: null,
      }, now),
    ).toBe(true);
  });

  it("blocks unsubscribed users", () => {
    expect(
      isDeliveryBlocked({
        deletedAt: null,
        emailDeliveryStatus: "unsubscribed",
        emailDeliveryRetryAfter: null,
      }, now),
    ).toBe(true);
  });

  it("blocks temporarily bounced users while retry window is active", () => {
    expect(
      isDeliveryBlocked({
        deletedAt: null,
        emailDeliveryStatus: "temporaryBounced",
        emailDeliveryRetryAfter: new Date("2026-12-10T12:00:00Z"),
      }, now),
    ).toBe(true);
  });

  it("allows temporarily bounced users after retry window", () => {
    expect(
      isDeliveryBlocked({
        deletedAt: null,
        emailDeliveryStatus: "temporaryBounced",
        emailDeliveryRetryAfter: new Date("2026-12-08T12:00:00Z"),
      }, now),
    ).toBe(false);
  });

  it("blocks deleted accounts regardless of delivery status", () => {
    expect(
      isDeliveryBlocked({
        deletedAt: new Date("2026-12-09T11:00:00Z"),
        emailDeliveryStatus: "active",
        emailDeliveryRetryAfter: null,
      }, now),
    ).toBe(true);
  });
});
