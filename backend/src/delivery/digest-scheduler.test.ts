import { describe, expect, it } from "vitest";
import { calculateNextDigestAt, isDigestDue } from "./digest-scheduler";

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

  it("calculates the next daily delivery from the last sent digest", () => {
    expect(
      calculateNextDigestAt(
        "daily",
        new Date("2026-12-08T12:00:00Z"),
        new Date("2026-12-07T12:00:00Z"),
      ),
    ).toEqual(new Date("2026-12-08T12:00:00Z"));
  });

  it("calculates the next weekly delivery from onboarding", () => {
    expect(
      calculateNextDigestAt(
        "weekly",
        new Date("2026-12-08T12:00:00Z"),
        new Date("2026-12-01T12:00:00Z"),
      ),
    ).toEqual(new Date("2026-12-08T12:00:00Z"));
  });
});
