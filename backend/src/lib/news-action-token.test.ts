import { describe, expect, it } from "vitest";
import {
  createNewsActionToken,
  verifyNewsActionToken,
} from "./news-action-token";

describe("news action token", () => {
  const secret = "test-secret-with-at-least-32-characters";

  it("creates and verifies a temporary vote action", () => {
    const token = createNewsActionToken(
      {
        userId: "user-1",
        newsItemId: "news-1",
        action: "useful",
      },
      secret,
      new Date("2026-12-08T12:00:00Z"),
      60_000,
    );

    expect(
      verifyNewsActionToken(
        token,
        secret,
        new Date("2026-12-08T12:00:30Z"),
      ),
    ).toEqual({
      userId: "user-1",
      newsItemId: "news-1",
      action: "useful",
    });
  });

  it("rejects an expired vote action", () => {
    const token = createNewsActionToken(
      {
        userId: "user-1",
        newsItemId: "news-1",
        action: "notUseful",
      },
      secret,
      new Date("2026-12-08T12:00:00Z"),
      60_000,
    );

    expect(
      verifyNewsActionToken(
        token,
        secret,
        new Date("2026-12-08T12:02:00Z"),
      ),
    ).toBeNull();
  });
});
