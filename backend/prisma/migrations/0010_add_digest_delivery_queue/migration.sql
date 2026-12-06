-- CreateEnum
CREATE TYPE "DigestDeliveryJobStatus" AS ENUM ('queued', 'processing', 'sent', 'failed');

-- CreateEnum
CREATE TYPE "DigestDeliveryAttemptStatus" AS ENUM ('sent', 'failed');

-- CreateTable
CREATE TABLE "digest_delivery_job" (
    "id" TEXT NOT NULL,
    "digestId" TEXT NOT NULL,
    "status" "DigestDeliveryJobStatus" NOT NULL DEFAULT 'queued',
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "maxAttempts" INTEGER NOT NULL DEFAULT 3,
    "nextAttemptAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lockedAt" TIMESTAMP(3),
    "lastError" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "digest_delivery_job_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "digest_delivery_attempt" (
    "id" TEXT NOT NULL,
    "digestId" TEXT NOT NULL,
    "digestDeliveryJobId" TEXT NOT NULL,
    "attemptNumber" INTEGER NOT NULL,
    "status" "DigestDeliveryAttemptStatus" NOT NULL,
    "providerMessageId" TEXT,
    "errorMessage" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "digest_delivery_attempt_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "digest_delivery_job_digestId_key"
ON "digest_delivery_job"("digestId");

-- CreateIndex
CREATE INDEX "digest_delivery_job_status_nextAttemptAt_idx"
ON "digest_delivery_job"("status", "nextAttemptAt");

-- CreateIndex
CREATE INDEX "digest_delivery_job_lockedAt_idx"
ON "digest_delivery_job"("lockedAt");

-- CreateIndex
CREATE UNIQUE INDEX "digest_delivery_attempt_digestDeliveryJobId_attemptNumber_key"
ON "digest_delivery_attempt"("digestDeliveryJobId", "attemptNumber");

-- CreateIndex
CREATE INDEX "digest_delivery_attempt_digestId_attemptNumber_idx"
ON "digest_delivery_attempt"("digestId", "attemptNumber");

-- CreateIndex
CREATE INDEX "digest_delivery_attempt_status_createdAt_idx"
ON "digest_delivery_attempt"("status", "createdAt");

-- AddForeignKey
ALTER TABLE "digest_delivery_job"
ADD CONSTRAINT "digest_delivery_job_digestId_fkey"
FOREIGN KEY ("digestId") REFERENCES "digest"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "digest_delivery_attempt"
ADD CONSTRAINT "digest_delivery_attempt_digestId_fkey"
FOREIGN KEY ("digestId") REFERENCES "digest"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "digest_delivery_attempt"
ADD CONSTRAINT "digest_delivery_attempt_digestDeliveryJobId_fkey"
FOREIGN KEY ("digestDeliveryJobId") REFERENCES "digest_delivery_job"("id")
ON DELETE CASCADE ON UPDATE CASCADE;
