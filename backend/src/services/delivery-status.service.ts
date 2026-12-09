import { randomUUID } from "node:crypto";
import { prisma } from "../lib/prisma.js";

type EmailDeliveryStatus =
  | "active"
  | "temporaryBounced"
  | "permanentBounced"
  | "unsubscribed";

type EmailDeliveryEventType =
  | "temporaryBounce"
  | "permanentBounce"
  | "unsubscribe"
  | "resubscribe";

type DeliveryAccountState = {
  deletedAt: Date | null;
  emailDeliveryStatus: EmailDeliveryStatus;
  emailDeliveryRetryAfter: Date | null;
};

export function isDeliveryBlocked(
  account: DeliveryAccountState,
  now = new Date(),
) {
  if (account.deletedAt !== null) return true;
  if (account.emailDeliveryStatus === "permanentBounced") return true;
  if (account.emailDeliveryStatus === "unsubscribed") return true;
  if (
    account.emailDeliveryStatus === "temporaryBounced" &&
    account.emailDeliveryRetryAfter !== null &&
    account.emailDeliveryRetryAfter.getTime() > now.getTime()
  ) {
    return true;
  }
  return false;
}

type ApplyDeliveryEventInput = {
  userId: string;
  type: EmailDeliveryEventType;
  occurredAt: Date;
  providerMessageId?: string;
  retryAfter?: Date | null;
  payload?: unknown;
};

export async function applyDeliveryEvent(input: ApplyDeliveryEventInput) {
  const status =
    input.type === "temporaryBounce"
      ? "temporaryBounced"
      : input.type === "permanentBounce"
        ? "permanentBounced"
        : input.type === "unsubscribe"
          ? "unsubscribed"
          : "active";

  await prisma.$transaction(async (tx) => {
    await tx.user.update({
      where: { id: input.userId },
      data: {
        emailDeliveryStatus: status,
        emailDeliverySuppressedAt:
          status === "active" ? null : input.occurredAt,
        emailDeliveryRetryAfter:
          status === "temporaryBounced"
            ? input.retryAfter ?? null
            : null,
      },
    });

    await tx.emailDeliveryEvent.create({
      data: {
        id: randomUUID(),
        userId: input.userId,
        type: input.type,
        providerMessageId: input.providerMessageId,
        retryAfter: input.retryAfter ?? null,
        payload:
          input.payload === undefined
            ? undefined
            : { value: input.payload },
        occurredAt: input.occurredAt,
      },
    });

    if (status !== "active") {
      await tx.digest.updateMany({
        where: {
          userId: input.userId,
          status: { in: ["draft", "ready"] },
        },
        data: { status: "failed" },
      });

      await tx.digestDeliveryJob.updateMany({
        where: {
          digest: { userId: input.userId },
          status: { in: ["queued", "processing"] },
        },
        data: {
          status: "failed",
          lockedAt: null,
          lastError: `Delivery blocked: ${status}`,
        },
      });
    }
  });
}
