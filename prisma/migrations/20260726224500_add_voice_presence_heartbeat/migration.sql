ALTER TABLE "VoiceRoomParticipant"
ADD COLUMN "lastSeenAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

CREATE INDEX "VoiceRoomParticipant_isActive_lastSeenAt_idx"
ON "VoiceRoomParticipant"("isActive", "lastSeenAt");
