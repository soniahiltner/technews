-- CreateEnum
CREATE TYPE "DigestStatus" AS ENUM ('draft', 'ready', 'sent', 'failed');

-- CreateEnum
CREATE TYPE "DigestRelation" AS ENUM ('direct', 'related');

-- CreateEnum
CREATE TYPE "NewsDeliveryStatus" AS ENUM ('pending', 'sent', 'failed');

-- CreateTable
CREATE TABLE "digest" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "status" "DigestStatus" NOT NULL DEFAULT 'draft',
    "language" "PreferredLanguage" NOT NULL,
    "frequency" "DigestFrequency" NOT NULL,
    "scheduledAt" TIMESTAMP(3) NOT NULL,
    "sentAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "digest_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "digest_news_item" (
    "digestId" TEXT NOT NULL,
    "newsItemId" TEXT NOT NULL,
    "position" INTEGER NOT NULL,
    "relation" "DigestRelation" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "digest_news_item_pkey" PRIMARY KEY ("digestId", "newsItemId")
);

-- CreateTable
CREATE TABLE "news_delivery" (
    "id" TEXT NOT NULL,
    "digestId" TEXT,
    "userId" TEXT NOT NULL,
    "newsItemId" TEXT NOT NULL,
    "status" "NewsDeliveryStatus" NOT NULL DEFAULT 'pending',
    "frequency" "DigestFrequency" NOT NULL,
    "sentAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "news_delivery_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "digest_userId_scheduledAt_idx"
ON "digest"("userId", "scheduledAt");

-- CreateIndex
CREATE INDEX "digest_status_scheduledAt_idx"
ON "digest"("status", "scheduledAt");

-- CreateIndex
CREATE UNIQUE INDEX "digest_news_item_digestId_position_key"
ON "digest_news_item"("digestId", "position");

-- CreateIndex
CREATE INDEX "digest_news_item_newsItemId_idx"
ON "digest_news_item"("newsItemId");

-- CreateIndex
CREATE UNIQUE INDEX "news_delivery_userId_newsItemId_key"
ON "news_delivery"("userId", "newsItemId");

-- CreateIndex
CREATE INDEX "news_delivery_userId_sentAt_idx"
ON "news_delivery"("userId", "sentAt");

-- CreateIndex
CREATE INDEX "news_delivery_newsItemId_status_idx"
ON "news_delivery"("newsItemId", "status");

-- CreateIndex
CREATE INDEX "news_delivery_digestId_idx"
ON "news_delivery"("digestId");

-- AddForeignKey
ALTER TABLE "digest"
ADD CONSTRAINT "digest_userId_fkey"
FOREIGN KEY ("userId") REFERENCES "user"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "digest_news_item"
ADD CONSTRAINT "digest_news_item_digestId_fkey"
FOREIGN KEY ("digestId") REFERENCES "digest"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "digest_news_item"
ADD CONSTRAINT "digest_news_item_newsItemId_fkey"
FOREIGN KEY ("newsItemId") REFERENCES "news_item"("id")
ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "news_delivery"
ADD CONSTRAINT "news_delivery_digestId_fkey"
FOREIGN KEY ("digestId") REFERENCES "digest"("id")
ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "news_delivery"
ADD CONSTRAINT "news_delivery_userId_fkey"
FOREIGN KEY ("userId") REFERENCES "user"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "news_delivery"
ADD CONSTRAINT "news_delivery_newsItemId_fkey"
FOREIGN KEY ("newsItemId") REFERENCES "news_item"("id")
ON DELETE RESTRICT ON UPDATE CASCADE;
