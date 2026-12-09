import { z } from "zod";

export const deliveryPreferencesSchema = z.object({
  frequency: z.enum(["daily", "weekly", "monthly"]),
  isPaused: z.boolean(),
  pausedAt: z.string().nullable(),
  pausedUntil: z.string().nullable(),
  nextDeliveryAt: z.string().nullable(),
  deliveryStatus: z.enum([
    "active",
    "temporaryBounced",
    "permanentBounced",
    "unsubscribed",
  ]).optional().default("active"),
  deliveryRetryAfter: z.string().nullable().optional().default(null),
});

export type DeliveryPreferences = z.infer<typeof deliveryPreferencesSchema>;
