CREATE TYPE "ProjectKind" AS ENUM ('GAME', 'DESIGN');
CREATE TYPE "ShowcaseType" AS ENUM ('GAME', 'DESIGN');
CREATE TYPE "ShowcaseReactionType" AS ENUM ('LIKE', 'DISLIKE');

ALTER TABLE "Project"
ADD COLUMN "kind" "ProjectKind" NOT NULL DEFAULT 'GAME';

CREATE TABLE "ShowcaseEntry" (
    "id" TEXT NOT NULL,
    "title" VARCHAR(100) NOT NULL,
    "slug" VARCHAR(140) NOT NULL,
    "summary" VARCHAR(220) NOT NULL,
    "description" TEXT NOT NULL,
    "type" "ShowcaseType" NOT NULL,
    "coverUrl" VARCHAR(2048) NOT NULL,
    "demoUrl" VARCHAR(2048),
    "creatorId" TEXT NOT NULL,
    "projectId" TEXT,
    "isPublished" BOOLEAN NOT NULL DEFAULT true,
    "publishedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "ShowcaseEntry_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "ShowcaseContributor" (
    "id" TEXT NOT NULL,
    "entryId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "position" INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT "ShowcaseContributor_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "ShowcaseReaction" (
    "id" TEXT NOT NULL,
    "entryId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "type" "ShowcaseReactionType" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "ShowcaseReaction_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "ShowcaseComment" (
    "id" TEXT NOT NULL,
    "entryId" TEXT NOT NULL,
    "authorId" TEXT NOT NULL,
    "content" VARCHAR(1000) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),
    CONSTRAINT "ShowcaseComment_pkey" PRIMARY KEY ("id")
);

ALTER TABLE "FeaturedAward"
ADD COLUMN "showcaseEntryId" TEXT;

CREATE UNIQUE INDEX "ShowcaseEntry_slug_key" ON "ShowcaseEntry"("slug");
CREATE UNIQUE INDEX "ShowcaseEntry_projectId_key" ON "ShowcaseEntry"("projectId");
CREATE INDEX "ShowcaseEntry_type_isPublished_publishedAt_idx" ON "ShowcaseEntry"("type", "isPublished", "publishedAt");
CREATE INDEX "ShowcaseEntry_creatorId_createdAt_idx" ON "ShowcaseEntry"("creatorId", "createdAt");

CREATE UNIQUE INDEX "ShowcaseContributor_entryId_userId_key" ON "ShowcaseContributor"("entryId", "userId");
CREATE INDEX "ShowcaseContributor_userId_idx" ON "ShowcaseContributor"("userId");

CREATE UNIQUE INDEX "ShowcaseReaction_entryId_userId_key" ON "ShowcaseReaction"("entryId", "userId");
CREATE INDEX "ShowcaseReaction_entryId_type_idx" ON "ShowcaseReaction"("entryId", "type");
CREATE INDEX "ShowcaseReaction_userId_createdAt_idx" ON "ShowcaseReaction"("userId", "createdAt");

CREATE INDEX "ShowcaseComment_entryId_deletedAt_createdAt_idx" ON "ShowcaseComment"("entryId", "deletedAt", "createdAt");
CREATE INDEX "ShowcaseComment_authorId_createdAt_idx" ON "ShowcaseComment"("authorId", "createdAt");
CREATE INDEX "FeaturedAward_showcaseEntryId_idx" ON "FeaturedAward"("showcaseEntryId");

ALTER TABLE "ShowcaseEntry"
ADD CONSTRAINT "ShowcaseEntry_creatorId_fkey"
FOREIGN KEY ("creatorId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "ShowcaseEntry"
ADD CONSTRAINT "ShowcaseEntry_projectId_fkey"
FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "ShowcaseContributor"
ADD CONSTRAINT "ShowcaseContributor_entryId_fkey"
FOREIGN KEY ("entryId") REFERENCES "ShowcaseEntry"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "ShowcaseContributor"
ADD CONSTRAINT "ShowcaseContributor_userId_fkey"
FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "ShowcaseReaction"
ADD CONSTRAINT "ShowcaseReaction_entryId_fkey"
FOREIGN KEY ("entryId") REFERENCES "ShowcaseEntry"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "ShowcaseReaction"
ADD CONSTRAINT "ShowcaseReaction_userId_fkey"
FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "ShowcaseComment"
ADD CONSTRAINT "ShowcaseComment_entryId_fkey"
FOREIGN KEY ("entryId") REFERENCES "ShowcaseEntry"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "ShowcaseComment"
ADD CONSTRAINT "ShowcaseComment_authorId_fkey"
FOREIGN KEY ("authorId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "FeaturedAward"
ADD CONSTRAINT "FeaturedAward_showcaseEntryId_fkey"
FOREIGN KEY ("showcaseEntryId") REFERENCES "ShowcaseEntry"("id") ON DELETE SET NULL ON UPDATE CASCADE;
