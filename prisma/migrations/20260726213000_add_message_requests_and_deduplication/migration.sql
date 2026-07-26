CREATE TYPE "MessageRequestStatus" AS ENUM ('PENDING', 'ACCEPTED', 'REJECTED');

ALTER TABLE "Conversation"
ADD COLUMN "requestStatus" "MessageRequestStatus" NOT NULL DEFAULT 'ACCEPTED';

ALTER TABLE "Message"
ADD COLUMN "clientNonce" VARCHAR(64);

CREATE UNIQUE INDEX "Message_clientNonce_key" ON "Message"("clientNonce");
