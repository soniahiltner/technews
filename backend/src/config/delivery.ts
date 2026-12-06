import { z } from "zod";

const deliveryConfigSchema = z.object({
  batchSize: z.coerce.number().int().positive().default(10),
  maxAttempts: z.coerce.number().int().positive().default(3),
  retryDelaysMs: z
    .string()
    .default("60000,600000,3600000")
    .transform((value) =>
      value
        .split(",")
        .map((delay) => Number(delay.trim()))
        .filter((delay) => Number.isInteger(delay) && delay >= 0),
    )
    .refine((delays) => delays.length > 0),
});

export function getDeliveryConfig() {
  return deliveryConfigSchema.parse({
    batchSize: process.env.DIGEST_DELIVERY_BATCH_SIZE,
    maxAttempts: process.env.DIGEST_DELIVERY_MAX_ATTEMPTS,
    retryDelaysMs: process.env.DIGEST_DELIVERY_RETRY_DELAYS_MS,
  });
}
