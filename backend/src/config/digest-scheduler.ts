import { z } from "zod";

export const digestSchedulerConfigSchema = z.object({
  cron: z.string().min(1).default("0 8 * * *"),
  timezone: z.string().min(1).default("Europe/Madrid"),
  deliveryHour: z.coerce.number().int().min(0).max(23).default(8),
});

export function getDigestSchedulerConfig() {
  return digestSchedulerConfigSchema.parse({
    cron: process.env.DIGEST_SCHEDULER_CRON?.trim(),
    timezone: process.env.DIGEST_SCHEDULER_TIMEZONE?.trim(),
    deliveryHour:
      process.env.DIGEST_DELIVERY_HOUR?.trim() ??
      process.env.DIGEST_DELIVERY_HOUR_UTC?.trim(),
  });
}
