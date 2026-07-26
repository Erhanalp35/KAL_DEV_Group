-- CreateEnum
CREATE TYPE "ProjectRoleType" AS ENUM (
  'GAME_DEVELOPER',
  'FRONTEND_DEVELOPER',
  'BACKEND_DEVELOPER',
  'FULLSTACK_DEVELOPER',
  'GAME_DESIGNER',
  'LEVEL_DESIGNER',
  'UI_UX_DESIGNER',
  'THREE_D_ARTIST',
  'TWO_D_ARTIST',
  'ANIMATOR',
  'SOUND_DESIGNER',
  'MUSICIAN',
  'WRITER',
  'PRODUCER',
  'QA_TESTER',
  'COMMUNITY_MANAGER',
  'OTHER'
);

-- CreateEnum
CREATE TYPE "ExperienceLevel" AS ENUM (
  'BEGINNER',
  'INTERMEDIATE',
  'ADVANCED',
  'ANY'
);

-- CreateEnum
CREATE TYPE "WorkType" AS ENUM (
  'REMOTE',
  'HYBRID',
  'ON_SITE',
  'FLEXIBLE'
);

-- CreateEnum
CREATE TYPE "CommitmentType" AS ENUM (
  'HOBBY',
  'PART_TIME',
  'FULL_TIME',
  'FLEXIBLE'
);

-- CreateEnum
CREATE TYPE "ProjectApplicationStatus" AS ENUM (
  'PENDING',
  'ACCEPTED',
  'REJECTED',
  'WITHDRAWN'
);

-- CreateEnum
CREATE TYPE "ProjectMemberRole" AS ENUM (
  'OWNER',
  'MANAGER',
  'MEMBER'
);

-- CreateTable
CREATE TABLE "ProjectRole" (
  "id" TEXT NOT NULL,
  "projectId" TEXT NOT NULL,
  "title" VARCHAR(80) NOT NULL,
  "roleType" "ProjectRoleType" NOT NULL,
  "description" VARCHAR(220) NOT NULL,
  "requirements" TEXT NOT NULL,
  "responsibilities" TEXT NOT NULL,
  "experienceLevel" "ExperienceLevel" NOT NULL DEFAULT 'ANY',
  "workType" "WorkType" NOT NULL DEFAULT 'REMOTE',
  "commitment" "CommitmentType" NOT NULL DEFAULT 'HOBBY',
  "openings" INTEGER NOT NULL,
  "filledOpenings" INTEGER NOT NULL DEFAULT 0,
  "isOpen" BOOLEAN NOT NULL DEFAULT true,
  "closedByCapacity" BOOLEAN NOT NULL DEFAULT false,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  "closedAt" TIMESTAMP(3),

  CONSTRAINT "ProjectRole_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "ProjectRole_openings_check" CHECK ("openings" BETWEEN 1 AND 20),
  CONSTRAINT "ProjectRole_filledOpenings_check" CHECK (
    "filledOpenings" BETWEEN 0 AND "openings"
  )
);

-- CreateTable
CREATE TABLE "ProjectApplication" (
  "id" TEXT NOT NULL,
  "roleId" TEXT NOT NULL,
  "applicantId" TEXT NOT NULL,
  "message" TEXT NOT NULL,
  "portfolioUrl" VARCHAR(2048),
  "experienceSummary" TEXT NOT NULL,
  "status" "ProjectApplicationStatus" NOT NULL DEFAULT 'PENDING',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  "reviewedAt" TIMESTAMP(3),
  "reviewedById" TEXT,

  CONSTRAINT "ProjectApplication_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProjectMember" (
  "id" TEXT NOT NULL,
  "projectId" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "roleId" TEXT,
  "displayRole" VARCHAR(80) NOT NULL,
  "memberRole" "ProjectMemberRole" NOT NULL DEFAULT 'MEMBER',
  "joinedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "leftAt" TIMESTAMP(3),
  "isActive" BOOLEAN NOT NULL DEFAULT true,

  CONSTRAINT "ProjectMember_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ProjectRole_projectId_isOpen_idx" ON "ProjectRole"("projectId", "isOpen");
CREATE INDEX "ProjectRole_isOpen_createdAt_idx" ON "ProjectRole"("isOpen", "createdAt");
CREATE INDEX "ProjectRole_roleType_idx" ON "ProjectRole"("roleType");
CREATE INDEX "ProjectRole_experienceLevel_idx" ON "ProjectRole"("experienceLevel");
CREATE INDEX "ProjectRole_workType_idx" ON "ProjectRole"("workType");
CREATE INDEX "ProjectRole_commitment_idx" ON "ProjectRole"("commitment");

CREATE INDEX "ProjectApplication_roleId_status_idx" ON "ProjectApplication"("roleId", "status");
CREATE INDEX "ProjectApplication_applicantId_status_idx" ON "ProjectApplication"("applicantId", "status");
CREATE INDEX "ProjectApplication_status_createdAt_idx" ON "ProjectApplication"("status", "createdAt");
CREATE INDEX "ProjectApplication_reviewedById_idx" ON "ProjectApplication"("reviewedById");

CREATE INDEX "ProjectMember_projectId_isActive_idx" ON "ProjectMember"("projectId", "isActive");
CREATE INDEX "ProjectMember_userId_isActive_idx" ON "ProjectMember"("userId", "isActive");
CREATE INDEX "ProjectMember_roleId_idx" ON "ProjectMember"("roleId");

-- Active records are unique while historical memberships and applications remain.
CREATE UNIQUE INDEX "ProjectApplication_pending_role_applicant_key"
ON "ProjectApplication"("roleId", "applicantId")
WHERE "status" = 'PENDING';

CREATE UNIQUE INDEX "ProjectMember_active_project_user_key"
ON "ProjectMember"("projectId", "userId")
WHERE "isActive" = true;

-- AddForeignKey
ALTER TABLE "ProjectRole"
ADD CONSTRAINT "ProjectRole_projectId_fkey"
FOREIGN KEY ("projectId") REFERENCES "Project"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "ProjectApplication"
ADD CONSTRAINT "ProjectApplication_roleId_fkey"
FOREIGN KEY ("roleId") REFERENCES "ProjectRole"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "ProjectApplication"
ADD CONSTRAINT "ProjectApplication_applicantId_fkey"
FOREIGN KEY ("applicantId") REFERENCES "User"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "ProjectApplication"
ADD CONSTRAINT "ProjectApplication_reviewedById_fkey"
FOREIGN KEY ("reviewedById") REFERENCES "User"("id")
ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "ProjectMember"
ADD CONSTRAINT "ProjectMember_projectId_fkey"
FOREIGN KEY ("projectId") REFERENCES "Project"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "ProjectMember"
ADD CONSTRAINT "ProjectMember_userId_fkey"
FOREIGN KEY ("userId") REFERENCES "User"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "ProjectMember"
ADD CONSTRAINT "ProjectMember_roleId_fkey"
FOREIGN KEY ("roleId") REFERENCES "ProjectRole"("id")
ON DELETE SET NULL ON UPDATE CASCADE;
