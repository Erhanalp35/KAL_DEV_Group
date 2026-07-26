"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { auth } from "@/auth";
import { getPrisma } from "@/lib/prisma";

async function requireInteractionUser() {
  const session = await auth();
  if (!session?.user?.id) redirect("/giris");
  return session.user.id;
}

export async function reactToShowcaseAction(formData: FormData) {
  const userId = await requireInteractionUser();
  const entryId = String(formData.get("entryId") ?? "");
  const slug = String(formData.get("slug") ?? "");
  const parsedType = z
    .enum(["LIKE", "DISLIKE"])
    .safeParse(formData.get("reaction"));

  if (!entryId || !slug || !parsedType.success) return;

  const prisma = getPrisma();
  const existing = await prisma.showcaseReaction.findUnique({
    where: { entryId_userId: { entryId, userId } },
    select: { id: true, type: true },
  });

  if (existing?.type === parsedType.data) {
    await prisma.showcaseReaction.delete({ where: { id: existing.id } });
  } else {
    await prisma.showcaseReaction.upsert({
      where: { entryId_userId: { entryId, userId } },
      create: { entryId, userId, type: parsedType.data },
      update: { type: parsedType.data },
      select: { id: true },
    });
  }

  revalidatePath(`/eserler/${slug}`);
  revalidatePath("/");
}

export async function addShowcaseCommentAction(formData: FormData) {
  const authorId = await requireInteractionUser();
  const entryId = String(formData.get("entryId") ?? "");
  const slug = String(formData.get("slug") ?? "");
  const parsed = z
    .string()
    .trim()
    .min(2)
    .max(1000)
    .safeParse(formData.get("content"));

  if (!entryId || !slug || !parsed.success) return;

  await getPrisma().$transaction(async (transaction) => {
    const existing = await transaction.showcaseComment.findFirst({
      where: { entryId, authorId, deletedAt: null },
      select: { id: true },
    });
    if (existing) {
      await transaction.showcaseComment.update({
        where: { id: existing.id },
        data: { content: parsed.data },
        select: { id: true },
      });
      return;
    }
    await transaction.showcaseComment.create({
      data: { entryId, authorId, content: parsed.data },
      select: { id: true },
    });
  });
  revalidatePath(`/eserler/${slug}`);
  revalidatePath("/");
}
