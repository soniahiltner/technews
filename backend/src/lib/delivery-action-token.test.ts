import { describe, expect, it } from "vitest";
import {
  createDeliveryActionToken,
  verifyDeliveryActionToken,
} from "./delivery-action-token.js";

describe("delivery action token", () => {
  const secret = "test-secret-with-at-least-32-characters";

  it("creates and verifies an unsubscribe action token", () => {
    const token = createDeliveryActionToken(
      { userId: "user-1", action: "unsubscribe" },
      secret,
      new Date("2026-12-09T12:00:00Z"),
      60_000,
    );

    expect(
      verifyDeliveryActionToken(
        token,
        secret,
        new Date("2026-12-09T12:00:30Z"),
      ),
    ).toEqual({ userId: "user-1", action: "unsubscribe" });
  });

  it("rejects expired unsubscribe action tokens", () => {
    const token = createDeliveryActionToken(
      { userId: "user-1", action: "unsubscribe" },
      secret,
      new Date("2026-12-09T12:00:00Z"),
      60_000,
    );

    expect(
      verifyDeliveryActionToken(
        token,
        secret,
        new Date("2026-12-09T12:02:30Z"),
      ),
    ).toBeNull();
  });
});
