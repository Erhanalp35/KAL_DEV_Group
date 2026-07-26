CREATE TYPE "FriendshipStatus" AS ENUM ('PENDING', 'ACCEPTED', 'REJECTED');
CREATE TYPE "ConversationType" AS ENUM ('DIRECT', 'GROUP');
CREATE TYPE "VoiceRoomPrivacy" AS ENUM ('PUBLIC', 'PASSWORD', 'INVITE_ONLY');
CREATE TYPE "FeaturedAwardSlot" AS ENUM ('WEEKLY_GAME', 'WEEKLY_DESIGN', 'YEARLY_GAME', 'YEARLY_DESIGN');

ALTER TABLE "Project" ADD COLUMN "genres" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[];
UPDATE "Project" SET "genres" = ARRAY["category"] WHERE cardinality("genres") = 0;

CREATE TABLE "Friendship" (
  "id" TEXT NOT NULL, "requesterId" TEXT NOT NULL, "addresseeId" TEXT NOT NULL,
  "status" "FriendshipStatus" NOT NULL DEFAULT 'PENDING',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Friendship_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "Friendship_no_self" CHECK ("requesterId" <> "addresseeId")
);
CREATE UNIQUE INDEX "Friendship_requesterId_addresseeId_key" ON "Friendship"("requesterId","addresseeId");
CREATE INDEX "Friendship_addresseeId_status_createdAt_idx" ON "Friendship"("addresseeId","status","createdAt");
CREATE INDEX "Friendship_requesterId_status_createdAt_idx" ON "Friendship"("requesterId","status","createdAt");

CREATE TABLE "Conversation" (
  "id" TEXT NOT NULL, "type" "ConversationType" NOT NULL, "title" VARCHAR(80),
  "creatorId" TEXT NOT NULL, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL, CONSTRAINT "Conversation_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "Conversation_creatorId_updatedAt_idx" ON "Conversation"("creatorId","updatedAt");
CREATE INDEX "Conversation_type_updatedAt_idx" ON "Conversation"("type","updatedAt");

CREATE TABLE "ConversationMember" (
  "id" TEXT NOT NULL, "conversationId" TEXT NOT NULL, "userId" TEXT NOT NULL,
  "joinedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "lastReadAt" TIMESTAMP(3),
  "isAdmin" BOOLEAN NOT NULL DEFAULT false, CONSTRAINT "ConversationMember_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "ConversationMember_conversationId_userId_key" ON "ConversationMember"("conversationId","userId");
CREATE INDEX "ConversationMember_userId_joinedAt_idx" ON "ConversationMember"("userId","joinedAt");

CREATE TABLE "Message" (
  "id" TEXT NOT NULL, "conversationId" TEXT NOT NULL, "senderId" TEXT NOT NULL,
  "content" TEXT NOT NULL, "attachmentUrl" VARCHAR(2048),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "editedAt" TIMESTAMP(3), "deletedAt" TIMESTAMP(3),
  CONSTRAINT "Message_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "Message_conversationId_createdAt_idx" ON "Message"("conversationId","createdAt");
CREATE INDEX "Message_senderId_createdAt_idx" ON "Message"("senderId","createdAt");

CREATE TABLE "CommunityPost" (
  "id" TEXT NOT NULL, "authorId" TEXT NOT NULL, "content" TEXT NOT NULL, "imageUrl" VARCHAR(2048),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL,
  "deletedAt" TIMESTAMP(3), CONSTRAINT "CommunityPost_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "CommunityPost_deletedAt_createdAt_idx" ON "CommunityPost"("deletedAt","createdAt");
CREATE INDEX "CommunityPost_authorId_createdAt_idx" ON "CommunityPost"("authorId","createdAt");

CREATE TABLE "VoiceRoom" (
  "id" TEXT NOT NULL, "ownerId" TEXT NOT NULL, "title" VARCHAR(80) NOT NULL,
  "description" VARCHAR(220), "privacy" "VoiceRoomPrivacy" NOT NULL DEFAULT 'PUBLIC',
  "passwordHash" VARCHAR(60), "capacity" INTEGER NOT NULL DEFAULT 12,
  "isActive" BOOLEAN NOT NULL DEFAULT true, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "closedAt" TIMESTAMP(3), CONSTRAINT "VoiceRoom_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "VoiceRoom_capacity" CHECK ("capacity" BETWEEN 2 AND 50)
);
CREATE INDEX "VoiceRoom_isActive_createdAt_idx" ON "VoiceRoom"("isActive","createdAt");
CREATE INDEX "VoiceRoom_ownerId_isActive_idx" ON "VoiceRoom"("ownerId","isActive");

CREATE TABLE "VoiceRoomParticipant" (
  "id" TEXT NOT NULL, "roomId" TEXT NOT NULL, "userId" TEXT NOT NULL,
  "joinedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "leftAt" TIMESTAMP(3),
  "isActive" BOOLEAN NOT NULL DEFAULT true, "isMuted" BOOLEAN NOT NULL DEFAULT false,
  "cameraOn" BOOLEAN NOT NULL DEFAULT false, "screenOn" BOOLEAN NOT NULL DEFAULT false,
  CONSTRAINT "VoiceRoomParticipant_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "VoiceRoomParticipant_roomId_isActive_idx" ON "VoiceRoomParticipant"("roomId","isActive");
CREATE INDEX "VoiceRoomParticipant_userId_isActive_idx" ON "VoiceRoomParticipant"("userId","isActive");

CREATE TABLE "FeaturedAward" (
  "id" TEXT NOT NULL, "slot" "FeaturedAwardSlot" NOT NULL, "title" VARCHAR(100) NOT NULL,
  "description" VARCHAR(300) NOT NULL, "period" VARCHAR(40) NOT NULL, "coverUrl" VARCHAR(2048),
  "rating" VARCHAR(8) NOT NULL DEFAULT '5.0', "likes" VARCHAR(16) NOT NULL DEFAULT '0',
  "comments" VARCHAR(16) NOT NULL DEFAULT '0', "views" VARCHAR(16) NOT NULL DEFAULT '0',
  "editorId" TEXT, "updatedAt" TIMESTAMP(3) NOT NULL, CONSTRAINT "FeaturedAward_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "FeaturedAward_slot_key" ON "FeaturedAward"("slot");
CREATE INDEX "FeaturedAward_updatedAt_idx" ON "FeaturedAward"("updatedAt");

CREATE TABLE "FeaturedAwardParticipant" (
  "id" TEXT NOT NULL, "awardId" TEXT NOT NULL, "userId" TEXT NOT NULL, "position" INTEGER NOT NULL DEFAULT 0,
  CONSTRAINT "FeaturedAwardParticipant_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "FeaturedAwardParticipant_awardId_userId_key" ON "FeaturedAwardParticipant"("awardId","userId");
CREATE INDEX "FeaturedAwardParticipant_userId_idx" ON "FeaturedAwardParticipant"("userId");

ALTER TABLE "Friendship" ADD CONSTRAINT "Friendship_requesterId_fkey" FOREIGN KEY ("requesterId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Friendship" ADD CONSTRAINT "Friendship_addresseeId_fkey" FOREIGN KEY ("addresseeId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Conversation" ADD CONSTRAINT "Conversation_creatorId_fkey" FOREIGN KEY ("creatorId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ConversationMember" ADD CONSTRAINT "ConversationMember_conversationId_fkey" FOREIGN KEY ("conversationId") REFERENCES "Conversation"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ConversationMember" ADD CONSTRAINT "ConversationMember_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Message" ADD CONSTRAINT "Message_conversationId_fkey" FOREIGN KEY ("conversationId") REFERENCES "Conversation"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Message" ADD CONSTRAINT "Message_senderId_fkey" FOREIGN KEY ("senderId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "CommunityPost" ADD CONSTRAINT "CommunityPost_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "VoiceRoom" ADD CONSTRAINT "VoiceRoom_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "VoiceRoomParticipant" ADD CONSTRAINT "VoiceRoomParticipant_roomId_fkey" FOREIGN KEY ("roomId") REFERENCES "VoiceRoom"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "VoiceRoomParticipant" ADD CONSTRAINT "VoiceRoomParticipant_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "FeaturedAward" ADD CONSTRAINT "FeaturedAward_editorId_fkey" FOREIGN KEY ("editorId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "FeaturedAwardParticipant" ADD CONSTRAINT "FeaturedAwardParticipant_awardId_fkey" FOREIGN KEY ("awardId") REFERENCES "FeaturedAward"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "FeaturedAwardParticipant" ADD CONSTRAINT "FeaturedAwardParticipant_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
