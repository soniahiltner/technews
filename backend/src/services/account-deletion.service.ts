import { prisma } from "../lib/prisma.js";

const PURGE_DELAY_MS = 30 * 24 * 60 * 60 * 1000;

export type AccountDeletionStatus = {
  deleted: boolean;
  requestedAt: Date | null;
  purgesAt: Date | null;
};

export function isAccountDeletionBlockingDelivery(
  account: { deletedAt: Date | null },
  _now = new Date(),
) {
  return account.deletedAt !== null;
}

export function shouldPurgeAccount(
  account: { accountDeletionPurgesAt: Date | null },
  now = new Date(),
) {
  return (
    account.accountDeletionPurgesAt !== null &&
    account.accountDeletionPurgesAt.getTime() <= now.getTime()
  );
}

export async function getAccountDeletionStatus(
  userId: string,
): Promise<AccountDeletionStatus> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      deletedAt: true,
      accountDeletionRequestedAt: true,
      accountDeletionPurgesAt: true,
    },
  });

  if (!user) {
    return {
      deleted: true,
      requestedAt: null,
      purgesAt: null,
    };
  }

  return {
    deleted: user.deletedAt !== null,
    requestedAt: user.accountDeletionRequestedAt,
    purgesAt: user.accountDeletionPurgesAt,
  };
}

export async function requestAccountDeletion(userId: string, now = new Date()) {
  const purgesAt = new Date(now.getTime() + PURGE_DELAY_MS);

  await prisma.$transaction(async (tx) => {
    await tx.user.update({
      where: { id: userId },
      data: {
        deletedAt: now,
        accountDeletionRequestedAt: now,
        accountDeletionPurgesAt: purgesAt,
        digestPausedAt: now,
        digestPausedUntil: null,
      },
    });

    await tx.session.deleteMany({ where: { userId } });

    await tx.digest.updateMany({
      where: {
        userId,
        status: { in: ["draft", "ready"] },
      },
      data: { status: "failed" },
    });

    await tx.digestDeliveryJob.updateMany({
      where: {
        digest: { userId },
        status: { in: ["queued", "processing"] },
      },
      data: {
        status: "failed",
        lockedAt: null,
        lastError: "Account deletion requested.",
      },
    });
  });

  return {
    deleted: true,
    requestedAt: now,
    purgesAt,
  };
}

export async function purgeDueAccounts(
  now = new Date(),
  onCompleted?: (account: { email: string; name: string }) => Promise<void>,
): Promise<{ purged: number }> {
  const users = await prisma.user.findMany({
    where: {
      deletedAt: { not: null },
      accountDeletionPurgesAt: { lte: now },
    },
    select: {
      id: true,
      email: true,
      name: true,
    },
  });

  for (const user of users) {
    await prisma.user.delete({ where: { id: user.id } });
    if (onCompleted) {
      await onCompleted({ email: user.email, name: user.name }).catch((error) => {
        console.error("Failed to send account deletion confirmation", error);
      });
    }
  }

  return { purged: users.length };
}
