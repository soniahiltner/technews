CREATE TYPE "NewsVoteValue" AS ENUM ('useful', 'notUseful');

CREATE TABLE "news_vote" (
    "userId" TEXT NOT NULL,
    "newsItemId" TEXT NOT NULL,
    "value" "NewsVoteValue" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "news_vote_pkey" PRIMARY KEY ("userId","newsItemId")
);

CREATE INDEX "news_vote_newsItemId_value_idx"
ON "news_vote"("newsItemId", "value");

ALTER TABLE "news_vote"
ADD CONSTRAINT "news_vote_userId_fkey"
FOREIGN KEY ("userId") REFERENCES "user"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "news_vote"
ADD CONSTRAINT "news_vote_newsItemId_fkey"
FOREIGN KEY ("newsItemId") REFERENCES "news_item"("id")
ON DELETE CASCADE ON UPDATE CASCADE;
