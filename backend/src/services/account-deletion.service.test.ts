import { describe, expect, it } from "vitest";
import {
  isAccountDeletionBlockingDelivery,
  shouldPurgeAccount,
} from "./account-deletion.service";

describe("account deletion", () => {
  it("blocks delivery immediately for a deleted account", () => {
    expect(
      isAccountDeletionBlockingDelivery(
        { deletedAt: new Date("2026-12-09T10:00:00Z") },
        new Date("2026-12-09T10:00:01Z"),
      ),
    ).toBe(true);
  });

  it("does not treat an active account as deleted", () => {
    expect(
      isAccountDeletionBlockingDelivery(
        { deletedAt: null },
        new Date("2026-12-09T10:00:01Z"),
      ),
    ).toBe(false);
  });

  it("purges a deleted account after the 30-day window", () => {
    expect(
      shouldPurgeAccount(
        { accountDeletionPurgesAt: new Date("2027-01-08T10:00:00Z") },
        new Date("2027-01-08T10:00:00Z"),
      ),
    ).toBe(true);
  });

  it("keeps a deleted account until the purge window expires", () => {
    expect(
      shouldPurgeAccount(
        { accountDeletionPurgesAt: new Date("2027-01-08T10:00:00Z") },
        new Date("2027-01-07T10:00:00Z"),
      ),
    ).toBe(false);
  });
});
