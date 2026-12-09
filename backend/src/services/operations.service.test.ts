import { describe, expect, it } from "vitest";
import { buildHealthSnapshot } from "./operations.service.js";

describe("operations health snapshot", () => {
  it("returns aggregate counts without exposing personal data", () => {
    const snapshot = buildHealthSnapshot(
      true,
      {
        digestJobs: {
          queued: 2,
          processing: 1,
          sent: 12,
          failed: 3,
          retried: 4,
        },
        digests: {
          draft: 0,
          ready: 2,
          sent: 12,
          failed: 3,
        },
      },
    );

    expect(snapshot.status).toBe("ok");
    expect(snapshot.database).toBe("ok");
    expect(snapshot.queues).toEqual({
      queued: 2,
      processing: 1,
      failed: 3,
      sent: 12,
      retried: 4,
    });
    expect(JSON.stringify(snapshot)).not.toContain("@");
  });

  it("marks the snapshot degraded when the database is unavailable", () => {
    const snapshot = buildHealthSnapshot(false, null);

    expect(snapshot.status).toBe("degraded");
    expect(snapshot.database).toBe("unavailable");
    expect(snapshot.queues).toBeNull();
  });
});
