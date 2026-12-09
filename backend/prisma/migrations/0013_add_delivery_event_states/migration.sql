CREATE TYPE "EmailDeliveryStatus" AS ENUM (
  'active',
  'temporaryBounced',
  'permanentBounced',
  'unsubscribed'
);

CREATE TYPE "EmailDeliveryEventType" AS ENUM (
  'temporaryBounce',
  'permanentBounce',
  'unsubscribe',
  'resubscribe'
);

ALTER TABLE "user"
ADD COLUMN "emailDeliveryStatus" "EmailDeliveryStatus" NOT NULL DEFAULT 'active',
ADD COLUMN "emailDeliverySuppressedAt" TIMESTAMP(3),
ADD COLUMN "emailDeliveryRetryAfter" TIMESTAMP(3);

CREATE TABLE "email_delivery_event" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "type" "EmailDeliveryEventType" NOT NULL,
  "providerMessageId" TEXT,
  "retryAfter" TIMESTAMP(3),
  "payload" JSONB,
  "occurredAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "email_delivery_event_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "user_emailDeliveryStatus_idx"
ON "user"("emailDeliveryStatus");

CREATE INDEX "user_emailDeliveryRetryAfter_idx"
ON "user"("emailDeliveryRetryAfter");

CREATE INDEX "email_delivery_event_userId_occurredAt_idx"
ON "email_delivery_event"("userId", "occurredAt");

CREATE INDEX "email_delivery_event_type_occurredAt_idx"
ON "email_delivery_event"("type", "occurredAt");

ALTER TABLE "email_delivery_event"
ADD CONSTRAINT "email_delivery_event_userId_fkey"
FOREIGN KEY ("userId") REFERENCES "user"("id")
ON DELETE CASCADE ON UPDATE CASCADE;
