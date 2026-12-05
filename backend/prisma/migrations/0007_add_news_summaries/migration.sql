-- CreateEnum
CREATE TYPE "SummaryLanguage" AS ENUM ('es', 'en');

-- CreateEnum
CREATE TYPE "NewsSummaryStatus" AS ENUM ('pending', 'succeeded', 'failed', 'fallback');

-- CreateTable
CREATE TABLE "news_summary" (
    "id" TEXT NOT NULL,
    "newsItemId" TEXT NOT NULL,
    "language" "SummaryLanguage" NOT NULL,
    "status" "NewsSummaryStatus" NOT NULL DEFAULT 'pending',
    "content" TEXT,
    "provider" TEXT,
    "model" TEXT,
    "sourceFingerprint" TEXT NOT NULL,
    "errorMessage" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "news_summary_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "news_summary_newsItemId_language_key"
ON "news_summary"("newsItemId", "language");

-- CreateIndex
CREATE INDEX "news_summary_status_language_idx"
ON "news_summary"("status", "language");

-- CreateIndex
CREATE INDEX "news_summary_newsItemId_sourceFingerprint_idx"
ON "news_summary"("newsItemId", "sourceFingerprint");

-- AddForeignKey
ALTER TABLE "news_summary"
ADD CONSTRAINT "news_summary_newsItemId_fkey"
FOREIGN KEY ("newsItemId") REFERENCES "news_item"("id")
ON DELETE CASCADE ON UPDATE CASCADE;
