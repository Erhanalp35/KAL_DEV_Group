CREATE TABLE "VoiceRoomSignal" (
    "id" TEXT NOT NULL,
    "roomId" TEXT NOT NULL,
    "fromUserId" TEXT NOT NULL,
    "toUserId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "payload" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "VoiceRoomSignal_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "VoiceRoomSignal_roomId_toUserId_createdAt_idx"
ON "VoiceRoomSignal"("roomId", "toUserId", "createdAt");

CREATE INDEX "VoiceRoomSignal_createdAt_idx"
ON "VoiceRoomSignal"("createdAt");

ALTER TABLE "VoiceRoomSignal"
ADD CONSTRAINT "VoiceRoomSignal_roomId_fkey"
FOREIGN KEY ("roomId") REFERENCES "VoiceRoom"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "VoiceRoomSignal"
ADD CONSTRAINT "VoiceRoomSignal_fromUserId_fkey"
FOREIGN KEY ("fromUserId") REFERENCES "User"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "VoiceRoomSignal"
ADD CONSTRAINT "VoiceRoomSignal_toUserId_fkey"
FOREIGN KEY ("toUserId") REFERENCES "User"("id")
ON DELETE CASCADE ON UPDATE CASCADE;
