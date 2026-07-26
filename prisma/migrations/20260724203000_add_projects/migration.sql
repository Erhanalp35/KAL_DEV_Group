-- CreateEnum
CREATE TYPE "ProjectStatus" AS ENUM (
  'DRAFT',
  'RECRUITING',
  'IN_DEVELOPMENT',
  'PAUSED',
  'COMPLETED',
  'CANCELLED'
);

-- CreateEnum
CREATE TYPE "ProjectVisibility" AS ENUM (
  'PUBLIC',
  'UNLISTED',
  'PRIVATE'
);

-- CreateTable
CREATE TABLE "Project" (
  "id" TEXT NOT NULL,
  "title" VARCHAR(80) NOT NULL,
  "slug" VARCHAR(120) NOT NULL,
  "shortDescription" VARCHAR(180) NOT NULL,
  "description" TEXT NOT NULL,
  "status" "ProjectStatus" NOT NULL DEFAULT 'DRAFT',
  "visibility" "ProjectVisibility" NOT NULL DEFAULT 'PRIVATE',
  "engine" VARCHAR(40) NOT NULL,
  "category" VARCHAR(40) NOT NULL,
  "platforms" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  "teamSize" INTEGER NOT NULL DEFAULT 1,
  "maxTeamSize" INTEGER NOT NULL,
  "ownerId" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  "publishedAt" TIMESTAMP(3),

  CONSTRAINT "Project_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Project_slug_key" ON "Project"("slug");
CREATE INDEX "Project_ownerId_updatedAt_idx" ON "Project"("ownerId", "updatedAt");
CREATE INDEX "Project_visibility_status_updatedAt_idx" ON "Project"("visibility", "status", "updatedAt");
CREATE INDEX "Project_engine_idx" ON "Project"("engine");
CREATE INDEX "Project_category_idx" ON "Project"("category");

-- AddForeignKey
ALTER TABLE "Project"
ADD CONSTRAINT "Project_ownerId_fkey"
FOREIGN KEY ("ownerId") REFERENCES "User"("id")
ON DELETE CASCADE ON UPDATE CASCADE;
