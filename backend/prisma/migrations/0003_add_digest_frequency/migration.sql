-- CreateEnum
CREATE TYPE "DigestFrequency" AS ENUM ('daily', 'weekly', 'monthly');

-- AlterTable
ALTER TABLE "user_interest"
ADD COLUMN "frequency" "DigestFrequency" NOT NULL DEFAULT 'daily';
