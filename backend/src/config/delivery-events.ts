import { z } from "zod";

const deliveryEventConfigSchema = z.object({
  webhookSecret: z.string().min(1),
  temporaryBounceRetryDelayMs: z.coerce.number().int().positive().default(86_400_000),
});

export function getDeliveryEventConfig() {
  return deliveryEventConfigSchema.parse({
    webhookSecret: process.env.DELIVERY_WEBHOOK_SECRET,
    temporaryBounceRetryDelayMs: process.env.DIGEST_TEMP_BOUNCE_RETRY_DELAY_MS,
  });
}
