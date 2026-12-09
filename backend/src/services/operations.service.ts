export type OperationsQueueCounts = {
  queued: number;
  processing: number;
  sent: number;
  failed: number;
  retried: number;
};

export type OperationsHealthSnapshot = {
  status: "ok" | "degraded";
  database: "ok" | "unavailable";
  queues: OperationsQueueCounts | null;
  digests: {
    draft: number;
    ready: number;
    sent: number;
    failed: number;
  } | null;
};

export function buildHealthSnapshot(
  databaseAvailable: boolean,
  counts: {
    digestJobs: OperationsQueueCounts;
    digests: {
      draft: number;
      ready: number;
      sent: number;
      failed: number;
    };
  } | null,
): OperationsHealthSnapshot {
  if (!databaseAvailable || !counts) {
    return {
      status: "degraded",
      database: "unavailable",
      queues: null,
      digests: null,
    };
  }

  return {
    status: "ok",
    database: "ok",
    queues: counts.digestJobs,
    digests: counts.digests,
  };
}
