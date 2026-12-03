-- CreateEnum
CREATE TYPE "NewsClassificationSource" AS ENUM ('rules', 'manual', 'model');

-- CreateEnum
CREATE TYPE "NewsIngestionStatus" AS ENUM ('running', 'succeeded', 'failed', 'partial');

-- CreateEnum
CREATE TYPE "NewsContentKind" AS ENUM ('news', 'opinion', 'promotional', 'uncertain');

-- CreateEnum
CREATE TYPE "NewsReviewStatus" AS ENUM ('pending', 'approved', 'rejected');

-- CreateTable
CREATE TABLE "news_source" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "baseUrl" TEXT NOT NULL,
    "apiBaseUrl" TEXT,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "news_source_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "news_item" (
    "id" TEXT NOT NULL,
    "sourceId" TEXT NOT NULL,
    "externalId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "url" TEXT,
    "author" TEXT,
    "publishedAt" TIMESTAMP(3) NOT NULL,
    "ingestedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "sourceScore" INTEGER,
    "commentCount" INTEGER,
    "rawPayload" JSONB,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "news_item_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "news_item_category" (
    "newsItemId" TEXT NOT NULL,
    "categoryId" TEXT NOT NULL,
    "confidence" DOUBLE PRECISION,
    "classifiedBy" "NewsClassificationSource" NOT NULL,

    CONSTRAINT "news_item_category_pkey" PRIMARY KEY ("newsItemId", "categoryId")
);

-- CreateTable
CREATE TABLE "news_ingestion_run" (
    "id" TEXT NOT NULL,
    "sourceId" TEXT NOT NULL,
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "finishedAt" TIMESTAMP(3),
    "status" "NewsIngestionStatus" NOT NULL DEFAULT 'running',
    "itemsFound" INTEGER NOT NULL DEFAULT 0,
    "itemsCreated" INTEGER NOT NULL DEFAULT 0,
    "itemsUpdated" INTEGER NOT NULL DEFAULT 0,
    "errorMessage" TEXT,

    CONSTRAINT "news_ingestion_run_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "news_content_review" (
    "id" TEXT NOT NULL,
    "newsItemId" TEXT NOT NULL,
    "kind" "NewsContentKind" NOT NULL,
    "status" "NewsReviewStatus" NOT NULL DEFAULT 'pending',
    "reason" TEXT,
    "reviewedBy" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "news_content_review_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "news_duplicate_group" (
    "id" TEXT NOT NULL,
    "primaryNewsItemId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "news_duplicate_group_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "news_duplicate_member" (
    "groupId" TEXT NOT NULL,
    "newsItemId" TEXT NOT NULL,
    "similarity" DOUBLE PRECISION,

    CONSTRAINT "news_duplicate_member_pkey" PRIMARY KEY ("groupId", "newsItemId")
);

-- CreateIndex
CREATE UNIQUE INDEX "news_source_slug_key" ON "news_source"("slug");
CREATE INDEX "news_source_active_idx" ON "news_source"("active");

CREATE UNIQUE INDEX "news_item_sourceId_externalId_key" ON "news_item"("sourceId", "externalId");
CREATE INDEX "news_item_publishedAt_idx" ON "news_item"("publishedAt");
CREATE INDEX "news_item_sourceId_publishedAt_idx" ON "news_item"("sourceId", "publishedAt");
CREATE INDEX "news_item_deletedAt_idx" ON "news_item"("deletedAt");

CREATE INDEX "news_item_category_categoryId_idx" ON "news_item_category"("categoryId");
CREATE INDEX "news_ingestion_run_sourceId_startedAt_idx" ON "news_ingestion_run"("sourceId", "startedAt");
CREATE INDEX "news_ingestion_run_status_idx" ON "news_ingestion_run"("status");

CREATE UNIQUE INDEX "news_content_review_newsItemId_key" ON "news_content_review"("newsItemId");
CREATE INDEX "news_content_review_status_kind_idx" ON "news_content_review"("status", "kind");

CREATE UNIQUE INDEX "news_duplicate_group_primaryNewsItemId_key" ON "news_duplicate_group"("primaryNewsItemId");
CREATE UNIQUE INDEX "news_duplicate_member_newsItemId_key" ON "news_duplicate_member"("newsItemId");

-- AddForeignKey
ALTER TABLE "news_item"
ADD CONSTRAINT "news_item_sourceId_fkey"
FOREIGN KEY ("sourceId") REFERENCES "news_source"("id")
ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "news_item_category"
ADD CONSTRAINT "news_item_category_newsItemId_fkey"
FOREIGN KEY ("newsItemId") REFERENCES "news_item"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "news_item_category"
ADD CONSTRAINT "news_item_category_categoryId_fkey"
FOREIGN KEY ("categoryId") REFERENCES "category"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "news_ingestion_run"
ADD CONSTRAINT "news_ingestion_run_sourceId_fkey"
FOREIGN KEY ("sourceId") REFERENCES "news_source"("id")
ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "news_content_review"
ADD CONSTRAINT "news_content_review_newsItemId_fkey"
FOREIGN KEY ("newsItemId") REFERENCES "news_item"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "news_duplicate_group"
ADD CONSTRAINT "news_duplicate_group_primaryNewsItemId_fkey"
FOREIGN KEY ("primaryNewsItemId") REFERENCES "news_item"("id")
ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "news_duplicate_member"
ADD CONSTRAINT "news_duplicate_member_groupId_fkey"
FOREIGN KEY ("groupId") REFERENCES "news_duplicate_group"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "news_duplicate_member"
ADD CONSTRAINT "news_duplicate_member_newsItemId_fkey"
FOREIGN KEY ("newsItemId") REFERENCES "news_item"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

-- Seed the initial approved source
INSERT INTO "news_source"
    ("id", "slug", "name", "baseUrl", "apiBaseUrl", "active", "updatedAt")
VALUES
    (
        'hacker-news',
        'hacker-news',
        'Hacker News',
        'https://news.ycombinator.com/',
        'https://hacker-news.firebaseio.com/v0/',
        true,
        CURRENT_TIMESTAMP
    )
ON CONFLICT ("slug") DO UPDATE SET
    "name" = EXCLUDED."name",
    "baseUrl" = EXCLUDED."baseUrl",
    "apiBaseUrl" = EXCLUDED."apiBaseUrl",
    "active" = EXCLUDED."active",
    "updatedAt" = EXCLUDED."updatedAt";
