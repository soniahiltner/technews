import { describe, expect, it } from "vitest";
import { isDigestDue } from "./digest-scheduler";

describe("digest scheduler", () => {
  const now = new Date("2026-12-08T12:00:00Z");

  it("marks daily digest due after 24 hours", () => {
    expect(
      isDigestDue(
        "daily",
        now,
        new Date("2026-12-07T12:00:00Z"),
      ),
    ).toBe(true);
  });

  it("does not mark weekly digest due before seven days", () => {
    expect(
      isDigestDue(
        "weekly",
        now,
        new Date("2026-12-05T12:00:00Z"),
      ),
    ).toBe(false);
  });

  it("marks monthly digest due after 30 days", () => {
    expect(
      isDigestDue(
        "monthly",
        now,
        new Date("2026-11-08T12:00:00Z"),
      ),
    ).toBe(true);
  });
});
