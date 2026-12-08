import { z } from "zod";

export const digestSchedulerConfigSchema = z.object({
  cron: z.string().min(1).default("0 * * * *"),
  timezone: z.string().min(1).default("UTC"),
});

export function getDigestSchedulerConfig() {
  return digestSchedulerConfigSchema.parse({
    cron: process.env.DIGEST_SCHEDULER_CRON?.trim(),
    timezone: process.env.DIGEST_SCHEDULER_TIMEZONE?.trim(),
  });
}
