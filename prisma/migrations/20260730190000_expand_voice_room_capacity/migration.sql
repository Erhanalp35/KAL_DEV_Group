ALTER TABLE "VoiceRoom"
  DROP CONSTRAINT IF EXISTS "VoiceRoom_capacity";

ALTER TABLE "VoiceRoom"
  ADD CONSTRAINT "VoiceRoom_capacity"
  CHECK ("capacity" BETWEEN 2 AND 200);
