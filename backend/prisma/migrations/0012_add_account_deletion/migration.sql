ALTER TABLE "user"
ADD COLUMN "deletedAt" TIMESTAMP(3),
ADD COLUMN "accountDeletionRequestedAt" TIMESTAMP(3),
ADD COLUMN "accountDeletionPurgesAt" TIMESTAMP(3);

CREATE INDEX "user_deletedAt_idx"
ON "user"("deletedAt");

CREATE INDEX "user_accountDeletionPurgesAt_idx"
ON "user"("accountDeletionPurgesAt");
