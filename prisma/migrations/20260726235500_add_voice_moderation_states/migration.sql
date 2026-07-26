ALTER TABLE "VoiceRoomParticipant"
  ADD COLUMN "isDeafened" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN "isServerMuted" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN "isServerDeafened" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN "isSpeaking" BOOLEAN NOT NULL DEFAULT false;

ALTER TABLE "VoiceRoomParticipant"
  ALTER COLUMN "isMuted" SET DEFAULT true;

UPDATE "VoiceRoomParticipant"
SET "isMuted" = true,
    "cameraOn" = false,
    "screenOn" = false,
    "isSpeaking" = false
WHERE "isActive" = true;
