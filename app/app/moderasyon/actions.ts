"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin, requireModerator } from "@/lib/auth/current-user";
import { getPrisma } from "@/lib/prisma";

const optionalUploadedImage = z
  .string()
  .trim()
  .refine(
    (value) =>
      !value ||
      value.startsWith("/uploads/showcase/") ||
      value.startsWith("/api/media/"),
    "Görseli bilgisayarından yükle.",
  );

const postSchema = z
  .object({
    content: z.string().trim().max(2_000),
    imageUrl: optionalUploadedImage,
  })
  .refine((data) => data.content.length >= 3 || Boolean(data.imageUrl), {
    message: "Bir mesaj yaz veya fotoğraf ekle.",
  });

export type CommunityPostState = {
  status?: "success" | "error";
  message?: string;
  resetKey?: string;
};

const awardSchema = z.object({
  slot: z.enum([
    "WEEKLY_GAME",
    "WEEKLY_DESIGN",
    "YEARLY_GAME",
    "YEARLY_DESIGN",
  ]),
  period: z.string().trim().min(2).max(40),
  showcaseEntryId: z.string().trim().min(1),
});

export async function updateUserRoleAction(formData: FormData) {
  const admin = await requireAdmin();
  const kalCode = String(formData.get("kalCode") ?? "").trim().toUpperCase();
  const role = z
    .enum(["USER", "MODERATOR", "ADMIN"])
    .safeParse(formData.get("role"));

  if (!/^KD-\d{9}$/.test(kalCode) || !role.success) {
    return;
  }

  const target = await getPrisma().user.findUnique({
    where: { kalCode },
    select: { id: true },
  });

  if (!target || target.id === admin.id) {
    return;
  }

  await getPrisma().user.update({
    where: { id: target.id },
    data: { platformRole: role.data },
    select: { id: true },
  });

  revalidatePath("/app", "layout");
  revalidatePath("/app/moderasyon");
}

export async function createCommunityPostAction(
  _state: CommunityPostState,
  formData: FormData,
): Promise<CommunityPostState> {
  const moderator = await requireModerator();
  const parsed = postSchema.safeParse({
    content: formData.get("content"),
    imageUrl: formData.get("imageUrl"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message ?? "Paylaşım oluşturulamadı.",
    };
  }

  await getPrisma().communityPost.create({
    data: {
      authorId: moderator.id,
      content: parsed.data.content,
      imageUrl: parsed.data.imageUrl || null,
    },
    select: { id: true },
  });

  revalidatePath("/app/topluluk");
  revalidatePath("/app/moderasyon");
  return {
    status: "success",
    message: "Topluluk paylaşımı yayınlandı.",
    resetKey: crypto.randomUUID(),
  };
}

export async function deleteCommunityPostAction(formData: FormData) {
  await requireModerator();
  const postId = String(formData.get("postId") ?? "");

  if (postId) {
    await getPrisma().communityPost.updateMany({
      where: { id: postId, deletedAt: null },
      data: { deletedAt: new Date() },
    });
  }

  revalidatePath("/app/topluluk");
  revalidatePath("/app/moderasyon");
}

export async function updateFeaturedAwardAction(formData: FormData) {
  const moderator = await requireModerator();
  const parsed = awardSchema.safeParse({
    slot: formData.get("slot"),
    period: formData.get("period"),
    showcaseEntryId: formData.get("showcaseEntryId"),
  });

  if (!parsed.success) return;

  const expectedType = parsed.data.slot.endsWith("_GAME") ? "GAME" : "DESIGN";
  const selectedEntry = await getPrisma().showcaseEntry.findFirst({
    where: {
      id: parsed.data.showcaseEntryId,
      type: expectedType,
      isPublished: true,
    },
    include: {
      contributors: {
        orderBy: { position: "asc" },
        select: { userId: true },
      },
    },
  });

  if (!selectedEntry) return;
  const participantIds = selectedEntry.contributors.map((item) => item.userId);

  await getPrisma().$transaction(async (transaction) => {
    const award = await transaction.featuredAward.upsert({
      where: { slot: parsed.data.slot },
      create: {
        slot: parsed.data.slot,
        title: selectedEntry.title,
        description: selectedEntry.summary,
        period: parsed.data.period,
        coverUrl: selectedEntry.coverUrl,
        showcaseEntryId: selectedEntry.id,
        editorId: moderator.id,
      },
      update: {
        title: selectedEntry.title,
        description: selectedEntry.summary,
        period: parsed.data.period,
        coverUrl: selectedEntry.coverUrl,
        showcaseEntryId: selectedEntry.id,
        editorId: moderator.id,
      },
      select: { id: true },
    });

    await transaction.featuredAwardParticipant.deleteMany({
      where: { awardId: award.id },
    });

    if (participantIds.length > 0) {
      await transaction.featuredAwardParticipant.createMany({
        data: participantIds.map((userId, position) => ({
          awardId: award.id,
          userId,
          position,
        })),
      });
    }
  });

  revalidatePath("/");
  revalidatePath("/app/moderasyon");
}

export async function closeVoiceRoomAction(formData: FormData) {
  await requireModerator();
  const roomId = String(formData.get("roomId") ?? "");

  if (roomId) {
    await getPrisma().voiceRoom.updateMany({
      where: { id: roomId, isActive: true },
      data: { isActive: false, closedAt: new Date() },
    });
    await getPrisma().voiceRoomParticipant.updateMany({
      where: { roomId, isActive: true },
      data: { isActive: false, leftAt: new Date() },
    });
  }

  revalidatePath("/app/sesli-odalar");
  revalidatePath("/app/moderasyon");
}

export async function removeMessageAction(formData: FormData) {
  await requireModerator();
  const messageId = String(formData.get("messageId") ?? "");

  if (messageId) {
    await getPrisma().message.updateMany({
      where: { id: messageId, deletedAt: null },
      data: {
        content: "Bu mesaj moderasyon tarafından kaldırıldı.",
        attachmentUrl: null,
        deletedAt: new Date(),
      },
    });
  }

  revalidatePath("/app/mesajlar");
  revalidatePath("/app/moderasyon");
}
