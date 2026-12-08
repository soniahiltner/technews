import { app } from "./app.js";
import cron, { shutdown as shutdownCron } from "node-cron";
import { getDigestSchedulerConfig } from "./config/digest-scheduler.js";
import { DigestSchedulerService } from "./delivery/digest-scheduler.js";
import { DigestDeliveryWorker } from "./delivery/digest-delivery-worker.js";
import { ResendDigestEmailProvider } from "./delivery/resend-digest-email-provider.js";

const port = Number(process.env.PORT ?? 3001);

const server = app.listen(port, () => {
  console.log(`Backend listening on http://localhost:${port}`);
});

const schedulerConfig = getDigestSchedulerConfig();
const scheduler = new DigestSchedulerService();
const apiKey = process.env.RESEND_API_KEY?.trim();
const from = process.env.EMAIL_FROM?.trim();
const worker =
  apiKey && from
    ? new DigestDeliveryWorker(
        new ResendDigestEmailProvider(apiKey, from),
      )
    : null;

const digestTask = cron.schedule(
  schedulerConfig.cron,
  async () => {
    try {
      const result = await scheduler.planDueDigests();
      console.log(
        `Digest scheduler planned ${result.planned} digest(s); skipped ${result.skipped}.`,
      );

      if (worker) {
        const deliveryResult = await worker.processPendingJobs();
        console.log(
          `Digest delivery processed ${deliveryResult.processed}: ${deliveryResult.sent} sent, ${deliveryResult.retried} retried, ${deliveryResult.failed} failed.`,
        );
      }
    } catch (error) {
      console.error("Scheduled digest cycle failed", error);
    }
  },
  {
    timezone: schedulerConfig.timezone,
    name: "digest-scheduler",
    noOverlap: true,
  },
);

let shuttingDown = false;

async function shutdown() {
  if (shuttingDown) return;
  shuttingDown = true;
  await shutdownCron(5000);
  server.close();
}

process.once("SIGTERM", () => {
  void shutdown();
});

process.once("SIGINT", () => {
  void shutdown();
});
