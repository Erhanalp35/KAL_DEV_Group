UPDATE "ShowcaseComment" older
SET "deletedAt" = COALESCE(older."deletedAt", CURRENT_TIMESTAMP)
FROM "ShowcaseComment" newer
WHERE older."entryId" = newer."entryId"
  AND older."authorId" = newer."authorId"
  AND (
    older."createdAt" < newer."createdAt"
    OR (
      older."createdAt" = newer."createdAt"
      AND older."id" < newer."id"
    )
  );

CREATE UNIQUE INDEX "ShowcaseComment_entryId_authorId_key"
ON "ShowcaseComment"("entryId", "authorId")
WHERE "deletedAt" IS NULL;
