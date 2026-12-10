import { describe, expect, it } from "vitest";
import { calculateNextDigestAt, isDigestDue } from "./digest-scheduler";

describe("digest scheduler", () => {
  const now = new Date("2026-12-08T12:00:00Z");
  const madrid = "Europe/Madrid";

  it("marks daily digest due only after 08:00 Europe/Madrid on the next day", () => {
    expect(
      isDigestDue(
        "daily",
        new Date("2026-12-09T07:00:00Z"),
        new Date("2026-12-07T23:59:00Z"),
        8,
        madrid,
      ),
    ).toBe(true);
  });

  it("does not mark weekly digest due before seven days", () => {
    expect(
      isDigestDue(
        "weekly",
        now,
        new Date("2026-12-05T12:00:00Z"),
        8,
        madrid,
      ),
    ).toBe(false);
  });

  it("does not mark a daily digest due before 08:00 Europe/Madrid", () => {
    expect(
      isDigestDue(
        "daily",
        new Date("2026-12-08T06:59:59Z"),
        new Date("2026-12-07T01:00:00Z"),
        8,
        madrid,
      ),
    ).toBe(false);
  });

  it("marks monthly digest due after 30 days", () => {
    expect(
      isDigestDue(
        "monthly",
        now,
        new Date("2026-11-08T12:00:00Z"),
        8,
        madrid,
      ),
    ).toBe(true);
  });

  it("calculates the next daily delivery at 08:00 Europe/Madrid", () => {
    expect(
      calculateNextDigestAt(
        "daily",
        new Date("2026-12-08T12:00:00Z"),
        new Date("2026-12-07T12:00:00Z"),
        8,
        madrid,
      ),
    ).toEqual(new Date("2026-12-09T07:00:00Z"));
  });

  it("calculates the next weekly delivery at 08:00 Europe/Madrid", () => {
    expect(
      calculateNextDigestAt(
        "weekly",
        new Date("2026-12-08T12:00:00Z"),
        new Date("2026-12-01T12:00:00Z"),
        8,
        madrid,
      ),
    ).toEqual(new Date("2026-12-15T07:00:00Z"));
  });
});
