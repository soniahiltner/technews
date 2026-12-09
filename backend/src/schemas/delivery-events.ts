import { z } from "zod";

export const deliveryWebhookEventSchema = z.object({
  event: z.enum(["temporaryBounce", "permanentBounce", "unsubscribe"]),
  email: z.email(),
  providerMessageId: z.string().min(1).optional(),
  occurredAt: z
    .iso.datetime()
    .optional(),
  retryAfterMs: z.coerce.number().int().positive().optional(),
  payload: z.unknown().optional(),
});
