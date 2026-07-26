"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getPrisma } from "@/lib/prisma";
import { requireCurrentUser } from "@/lib/auth/current-user";
import { createNotification } from "@/lib/notifications/service";
import {
  profileFormSchema,
  profileUserIdSchema,
  settingsFormSchema,
} from "@/lib/profile/validation";

export type ProfileActionState = {
  status?: "success" | "error";
  message?: string;
  fieldErrors?: Record<string, string[] | undefined>;
};

function optionalText(value: FormDataEntryValue | null) {
  return String(value ?? "");
}

export async function updateProfileAction(
  _previousState: ProfileActionState,
  formData: FormData,
): Promise<ProfileActionState> {
  const user = await requireCurrentUser();
  const parsed = profileFormSchema.safeParse({
    displayName: optionalText(formData.get("displayName")),
    bio: optionalText(formData.get("bio")),
    location: optionalText(formData.get("location")),
    websiteUrl: optionalText(formData.get("websiteUrl")),
    portfolioUrl: optionalText(formData.get("portfolioUrl")),
    githubUrl: optionalText(formData.get("githubUrl")),
    avatarUrl: optionalText(formData.get("avatarUrl")),
    bannerUrl: optionalText(formData.get("bannerUrl")),
    skills: optionalText(formData.get("skills")),
    tools: optionalText(formData.get("tools")),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Lütfen işaretlenen profil alanlarını kontrol et.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const data = parsed.data;

  await getPrisma().user.update({
    where: { id: user.id },
    data: {
      displayName: data.displayName,
      bio: data.bio || null,
      location: data.location || null,
      websiteUrl: data.websiteUrl || null,
      portfolioUrl: data.portfolioUrl || null,
      githubUrl: data.githubUrl || null,
      avatarUrl: data.avatarUrl || null,
      bannerUrl: data.bannerUrl || null,
      skills: data.skills,
      tools: data.tools,
    },
    select: { id: true },
  });

  revalidatePath("/app", "layout");
  revalidatePath("/app/profil");
  revalidatePath(`/app/kullanicilar/${user.username}`);

  return {
    status: "success",
    message: "Profil değişikliklerin kaydedildi.",
  };
}

export async function updateSettingsAction(
  _previousState: ProfileActionState,
  formData: FormData,
): Promise<ProfileActionState> {
  const user = await requireCurrentUser();
  const parsed = settingsFormSchema.safeParse({
    profileVisibility: formData.get("profileVisibility"),
    messagePermission: formData.get("messagePermission"),
    theme: formData.get("theme"),
    showOnlineStatus: formData.has("showOnlineStatus"),
    showActivity: formData.has("showActivity"),
    notifyApplications: formData.has("notifyApplications"),
    notifyProjectInvites: formData.has("notifyProjectInvites"),
    notifyComments: formData.has("notifyComments"),
    notifyReactions: formData.has("notifyReactions"),
    notifyFollows: formData.has("notifyFollows"),
    notifyMessages: formData.has("notifyMessages"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Ayarlar doğrulanamadı. Lütfen tekrar dene.",
    };
  }

  await getPrisma().userSettings.upsert({
    where: { userId: user.id },
    create: { userId: user.id, ...parsed.data },
    update: parsed.data,
    select: { id: true },
  });

  revalidatePath("/app/ayarlar");
  return { status: "success", message: "Ayarların kaydedildi." };
}

export async function requestAccountDeletionAction() {
  const user = await requireCurrentUser();
  const now = new Date();
  const deletionScheduledAt = new Date(now);
  deletionScheduledAt.setDate(deletionScheduledAt.getDate() + 14);

  await getPrisma().user.update({
    where: { id: user.id },
    data: {
      accountStatus: "DEACTIVATION_PENDING",
      deletionRequestedAt: now,
      deletionScheduledAt,
    },
    select: { id: true },
  });

  revalidatePath("/app", "layout");
  redirect("/app/ayarlar?bildirim=hesap-silme-planlandi");
}

export async function cancelAccountDeletionAction() {
  const user = await requireCurrentUser();

  await getPrisma().user.update({
    where: { id: user.id },
    data: {
      accountStatus: "ACTIVE",
      deletionRequestedAt: null,
      deletionScheduledAt: null,
    },
    select: { id: true },
  });

  revalidatePath("/app", "layout");
  redirect("/app/ayarlar?bildirim=hesap-silme-iptal");
}

export async function toggleFollowAction(formData: FormData) {
  const currentUser = await requireCurrentUser();
  const parsedTargetId = profileUserIdSchema.safeParse(formData.get("targetId"));

  if (!parsedTargetId.success || parsedTargetId.data === currentUser.id) {
    redirect("/app/kullanicilar");
  }

  const targetId = parsedTargetId.data;
  const prisma = getPrisma();
  const target = await prisma.user.findFirst({
    where: { id: targetId, accountStatus: "ACTIVE" },
    select: { id: true, username: true },
  });

  if (!target) {
    redirect("/app/kullanicilar");
  }

  const blocked = await prisma.userBlock.findFirst({
    where: {
      OR: [
        { blockerId: currentUser.id, blockedId: target.id },
        { blockerId: target.id, blockedId: currentUser.id },
      ],
    },
    select: { id: true },
  });

  if (blocked) {
    redirect(`/app/kullanicilar/${target.username}?bildirim=takip-engellendi`);
  }

  const existing = await prisma.userFollow.findUnique({
    where: {
      followerId_followingId: {
        followerId: currentUser.id,
        followingId: target.id,
      },
    },
    select: { id: true },
  });

  if (existing) {
    await prisma.userFollow.delete({ where: { id: existing.id } });
  } else {
    await prisma.userFollow.create({
      data: { followerId: currentUser.id, followingId: target.id },
      select: { id: true },
    });
    await createNotification({
      recipientId: target.id,
      actorId: currentUser.id,
      type: "FOLLOW",
      title: "Yeni takipçi",
      body: `${currentUser.displayName} seni takip etmeye başladı.`,
      href: `/app/kullanicilar/${currentUser.username}`,
      idempotencyKey: `follow:${currentUser.id}:${target.id}`,
    });
  }

  revalidatePath("/app", "layout");
  revalidatePath("/app/bildirimler");
  revalidatePath(`/app/kullanicilar/${target.username}`);
}

export async function toggleBlockAction(formData: FormData) {
  const currentUser = await requireCurrentUser();
  const parsedTargetId = profileUserIdSchema.safeParse(formData.get("targetId"));

  if (!parsedTargetId.success || parsedTargetId.data === currentUser.id) {
    redirect("/app/kullanicilar");
  }

  const targetId = parsedTargetId.data;
  const prisma = getPrisma();
  const target = await prisma.user.findUnique({
    where: { id: targetId },
    select: { id: true, username: true },
  });

  if (!target) {
    redirect("/app/kullanicilar");
  }

  const existing = await prisma.userBlock.findUnique({
    where: {
      blockerId_blockedId: {
        blockerId: currentUser.id,
        blockedId: target.id,
      },
    },
    select: { id: true },
  });

  if (existing) {
    await prisma.userBlock.delete({ where: { id: existing.id } });
  } else {
    await prisma.$transaction([
      prisma.userBlock.create({
        data: { blockerId: currentUser.id, blockedId: target.id },
      }),
      prisma.userFollow.deleteMany({
        where: {
          OR: [
            { followerId: currentUser.id, followingId: target.id },
            { followerId: target.id, followingId: currentUser.id },
          ],
        },
      }),
    ]);
  }

  revalidatePath(`/app/kullanicilar/${target.username}`);
}
