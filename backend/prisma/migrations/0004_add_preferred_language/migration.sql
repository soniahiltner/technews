-- CreateEnum
CREATE TYPE "PreferredLanguage" AS ENUM ('es', 'en');

-- AlterTable
ALTER TABLE "user"
ADD COLUMN "preferredLanguage" "PreferredLanguage" NOT NULL DEFAULT 'es';
