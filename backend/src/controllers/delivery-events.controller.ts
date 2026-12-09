import type { Request, Response } from "express";
import { HttpError } from "../errors/http-error.js";
import { getDeliveryEventConfig } from "../config/delivery-events.js";
import { prisma } from "../lib/prisma.js";
import { deliveryWebhookEventSchema } from "../schemas/delivery-events.js";
import { applyDeliveryEvent } from "../services/delivery-status.service.js";
import { verifyDeliveryActionToken } from "../lib/delivery-action-token.js";

function getWebhookSecret(req: Request) {
  const header = req.headers["x-delivery-webhook-secret"];
  return typeof header === "string" ? header : "";
}

export async function receiveDeliveryWebhookEvent(req: Request, res: Response) {
  const { webhookSecret, temporaryBounceRetryDelayMs } = getDeliveryEventConfig();
  if (getWebhookSecret(req) !== webhookSecret) {
    throw new HttpError(401, "Invalid delivery webhook secret.");
  }

  const event = deliveryWebhookEventSchema.parse(req.body);
  const user = await prisma.user.findUnique({
    where: { email: event.email.trim().toLowerCase() },
    select: { id: true },
  });
  if (!user) {
    res.status(202).json({ accepted: true, reason: "Unknown email." });
    return;
  }

  const occurredAt = event.occurredAt
    ? new Date(event.occurredAt)
    : new Date();
  const retryAfter =
    event.event === "temporaryBounce"
      ? new Date(
          occurredAt.getTime() +
            (event.retryAfterMs ?? temporaryBounceRetryDelayMs),
        )
      : null;

  await applyDeliveryEvent({
    userId: user.id,
    type: event.event,
    occurredAt,
    providerMessageId: event.providerMessageId,
    retryAfter,
    payload: event.payload,
  });

  res.status(202).json({ accepted: true });
}

export async function unsubscribeFromDigestAction(req: Request, res: Response) {
  const secret =
    process.env["BETTER_AUTH_SECRET"]?.trim() ??
    process.env["NEWS_ACTION_SECRET"]?.trim();
  if (!secret) throw new HttpError(500, "Delivery action secret is not configured.");

  const rawToken = req.params["token"];
  const token = typeof rawToken === "string" ? rawToken : "";
  if (!token) throw new HttpError(400, "Missing token.");
  const payload = verifyDeliveryActionToken(token, secret);
  if (!payload) throw new HttpError(410, "The unsubscribe link has expired.");

  await applyDeliveryEvent({
    userId: payload.userId,
    type: "unsubscribe",
    occurredAt: new Date(),
    payload: { source: "email-action" },
  });

  res.status(200).json({ unsubscribed: true });
}
