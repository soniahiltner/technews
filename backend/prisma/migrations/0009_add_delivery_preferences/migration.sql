-- Move digest frequency from interests to the user
ALTER TABLE "user"
ADD COLUMN "digestFrequency" "DigestFrequency" NOT NULL DEFAULT 'daily';

ALTER TABLE "user"
ADD COLUMN "digestPausedAt" TIMESTAMP(3);

ALTER TABLE "user"
ADD COLUMN "digestPausedUntil" TIMESTAMP(3);

-- Preserve an existing explicit frequency if it differs from the default
UPDATE "user" AS u
SET "digestFrequency" = ui."frequency"
FROM (
    SELECT DISTINCT ON ("userId")
        "userId",
        "frequency"
    FROM "user_interest"
    WHERE "isPrimary" = true
       OR "frequency" IS NOT NULL
    ORDER BY "userId",
        "isPrimary" DESC,
        "createdAt" ASC
) AS ui
WHERE u."id" = ui."userId";

-- Remove the per-interest duplicate
ALTER TABLE "user_interest"
DROP COLUMN "frequency";
