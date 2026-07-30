"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { requireCurrentUser } from "@/lib/auth/current-user";
import { createNotification } from "@/lib/notifications/service";
import { getPrisma } from "@/lib/prisma";

async function acceptedFriendIds(userId: string) {
  const rows = await getPrisma().friendship.findMany({
    where: {
      status: "ACCEPTED",
      OR: [{ requesterId: userId }, { addresseeId: userId }],
    },
    select: { requesterId: true, addresseeId: true },
  });
  return rows.map((row) =>
    row.requesterId === userId ? row.addresseeId : row.requesterId,
  );
}

export async function createDirectConversationAction(formData: FormData) {
  const user = await requireCurrentUser();
  const friendId = String(
    formData.get("friendId") ?? formData.get("targetId") ?? "",
  );
  const friends = await acceptedFriendIds(user.id);
  const isFriend = friends.includes(friendId);
  const target = await getPrisma().user.findFirst({
    where: {
      id: friendId,
      accountStatus: "ACTIVE",
      blocksInitiated: { none: { blockedId: user.id } },
      blocksReceived: { none: { blockerId: user.id } },
    },
    select: {
      id: true,
      settings: { select: { messagePermission: true } },
    },
  });

  if (
    friendId === user.id ||
    !target ||
    (!isFriend && target.settings?.messagePermission === "NOBODY")
  ) {
    return;
  }

  const existing = await getPrisma().conversation.findFirst({
    where: {
      type: "DIRECT",
      AND: [
        { members: { some: { userId: user.id } } },
        { members: { some: { userId: friendId } } },
      ],
    },
    select: { id: true, requestStatus: true },
  });

  if (existing) {
    if (existing.requestStatus === "REJECTED") {
      await getPrisma().conversation.update({
        where: { id: existing.id },
        data: {
          requestStatus: isFriend ? "ACCEPTED" : "PENDING",
          creatorId: user.id,
        },
      });

      if (!isFriend) {
        redirect("/app/mesajlar?bildirim=mesaj-istegi-gonderildi");
      }

      redirect(`/app/mesajlar/${existing.id}`);
    }

    redirect(
      existing.requestStatus === "ACCEPTED"
        ? `/app/mesajlar/${existing.id}`
        : "/app/mesajlar?bildirim=mesaj-istegi-bekliyor",
    );
  }

  const conversation = await getPrisma().conversation.create({
    data: {
      type: "DIRECT",
      creatorId: user.id,
      requestStatus: isFriend ? "ACCEPTED" : "PENDING",
      members: {
        create: [
          { userId: user.id, isAdmin: true },
          { userId: friendId },
        ],
      },
    },
    select: { id: true },
  });

  if (!isFriend) {
    await createNotification({
      recipientId: target.id,
      actorId: user.id,
      type: "MESSAGE",
      title: "Yeni mesaj isteği",
      body: `${user.displayName} sana mesaj isteği gönderdi.`,
      href: "/app/mesajlar",
      idempotencyKey: `message-request:${conversation.id}:${target.id}`,
    });
    redirect("/app/mesajlar?bildirim=mesaj-istegi-gonderildi");
  }

  redirect(`/app/mesajlar/${conversation.id}`);
}

export async function respondMessageRequestAction(formData: FormData) {
  const user = await requireCurrentUser();
  const conversationId = String(formData.get("conversationId") ?? "");
  const intent =
    formData.get("intent") === "accept" ? "ACCEPTED" : "REJECTED";

  await getPrisma().conversation.updateMany({
    where: {
      id: conversationId,
      type: "DIRECT",
      requestStatus: "PENDING",
      creatorId: { not: user.id },
      members: { some: { userId: user.id } },
    },
    data: { requestStatus: intent },
  });
  revalidatePath("/app/mesajlar");
}

export async function createGroupConversationAction(formData: FormData) {
  const user = await requireCurrentUser();
  const title = String(formData.get("title") ?? "").trim().slice(0, 80);
  const requestedIds = Array.from(
    new Set(formData.getAll("memberIds").map(String)),
  );
  const friends = await acceptedFriendIds(user.id);
  const memberIds = requestedIds.filter((id) => friends.includes(id)).slice(0, 49);

  if (title.length < 2 || memberIds.length < 1) return;

  const conversation = await getPrisma().conversation.create({
    data: {
      type: "GROUP",
      title,
      creatorId: user.id,
      members: {
        create: [
          { userId: user.id, isAdmin: true },
          ...memberIds.map((userId) => ({ userId })),
        ],
      },
    },
    select: { id: true },
  });
  redirect(`/app/mesajlar/${conversation.id}`);
}

export async function updateGroupConversationAction(formData: FormData) {
  const user = await requireCurrentUser();
  const conversationId = String(formData.get("conversationId") ?? "");
  const title = String(formData.get("title") ?? "").trim().slice(0, 80);
  const description = String(formData.get("description") ?? "")
    .trim()
    .slice(0, 240);
  const avatarUrl = String(formData.get("avatarUrl") ?? "").trim();
  const validAvatar =
    !avatarUrl ||
    avatarUrl.startsWith("/uploads/showcase/") ||
    avatarUrl.startsWith("/api/media/") ||
    /^https?:\/\/\S+$/i.test(avatarUrl);

  if (title.length < 2 || !validAvatar) return;

  await getPrisma().conversation.updateMany({
    where: {
      id: conversationId,
      type: "GROUP",
      creatorId: user.id,
    },
    data: {
      title,
      description: description || null,
      avatarUrl: avatarUrl || null,
    },
  });

  revalidatePath(`/app/mesajlar/${conversationId}`);
  revalidatePath("/app/mesajlar");
}

export async function addGroupMemberAction(formData: FormData) {
  const user = await requireCurrentUser();
  const conversationId = String(formData.get("conversationId") ?? "");
  const memberId = String(formData.get("memberId") ?? "");
  const [group, friendship] = await Promise.all([
    getPrisma().conversation.findFirst({
      where: {
        id: conversationId,
        type: "GROUP",
        creatorId: user.id,
      },
      select: { id: true },
    }),
    getPrisma().friendship.findFirst({
      where: {
        status: "ACCEPTED",
        OR: [
          { requesterId: user.id, addresseeId: memberId },
          { requesterId: memberId, addresseeId: user.id },
        ],
      },
      select: { id: true },
    }),
  ]);

  if (!group || !friendship || memberId === user.id) return;

  await getPrisma().conversationMember.upsert({
    where: {
      conversationId_userId: { conversationId, userId: memberId },
    },
    create: { conversationId, userId: memberId },
    update: {},
  });

  revalidatePath(`/app/mesajlar/${conversationId}`);
  revalidatePath("/app/mesajlar");
}

export async function removeGroupMemberAction(formData: FormData) {
  const user = await requireCurrentUser();
  const conversationId = String(formData.get("conversationId") ?? "");
  const memberId = String(formData.get("memberId") ?? "");

  const group = await getPrisma().conversation.findFirst({
    where: {
      id: conversationId,
      type: "GROUP",
      creatorId: user.id,
    },
    select: { creatorId: true },
  });

  if (!group || memberId === group.creatorId) return;

  await getPrisma().conversationMember.deleteMany({
    where: { conversationId, userId: memberId },
  });
  revalidatePath(`/app/mesajlar/${conversationId}`);
  revalidatePath("/app/mesajlar");
}

export async function deleteConversationMessageAction(formData: FormData) {
  const user = await requireCurrentUser();
  const conversationId = String(formData.get("conversationId") ?? "");
  const messageId = String(formData.get("messageId") ?? "");
  const conversation = await getPrisma().conversation.findFirst({
    where: {
      id: conversationId,
      members: { some: { userId: user.id } },
    },
    select: { type: true, creatorId: true },
  });

  if (!conversation) return;

  await getPrisma().message.updateMany({
    where: {
      id: messageId,
      conversationId,
      deletedAt: null,
      ...(conversation.type === "GROUP" && conversation.creatorId === user.id
        ? {}
        : { senderId: user.id }),
    },
    data: {
      deletedAt: new Date(),
      content: "",
      attachmentUrl: null,
    },
  });

  revalidatePath(`/app/mesajlar/${conversationId}`);
  revalidatePath("/app/mesajlar");
}

export async function sendMessageAction(
  conversationId: string,
  _state: { resetKey?: string; message?: string },
  formData: FormData,
): Promise<{ resetKey?: string; message?: string }> {
  const user = await requireCurrentUser();
  const content = String(formData.get("content") ?? "").trim();
  const attachmentUrl = String(formData.get("attachmentUrl") ?? "").trim();
  const validAttachment =
    /^https?:\/\/\S+$/i.test(attachmentUrl) ||
    attachmentUrl.startsWith("/uploads/showcase/") ||
    attachmentUrl.startsWith("/api/media/");
  const clientNonce = String(formData.get("clientNonce") ?? "");
  if (
    (!content && !validAttachment) ||
    content.length > 4_000 ||
    !/^[a-f0-9-]{20,64}$/i.test(clientNonce)
  ) {
    return { message: "Mesaj gönderilemedi." };
  }

  const conversation = await getPrisma().conversation.findFirst({
    where: {
      id: conversationId,
      requestStatus: "ACCEPTED",
      members: { some: { userId: user.id } },
    },
    select: {
      id: true,
      title: true,
      members: { where: { userId: { not: user.id } }, select: { userId: true } },
    },
  });
  if (!conversation) return { message: "Bu konuşmaya mesaj gönderemezsin." };

  const tooRecent = await getPrisma().message.findFirst({
    where: {
      conversationId,
      senderId: user.id,
      createdAt: { gte: new Date(Date.now() - 500) },
    },
    select: { id: true },
  });

  if (tooRecent) return { message: "Mesaj gönderilemedi." };

  const message = await getPrisma().message.upsert({
    where: { clientNonce },
    create: {
      conversationId,
      senderId: user.id,
      content,
      clientNonce,
      attachmentUrl: validAttachment ? attachmentUrl : null,
    },
    update: {},
    select: { id: true, senderId: true },
  });

  if (message.senderId !== user.id) {
    return { message: "Mesaj gönderilemedi." };
  }

  after(async () => {
    await Promise.all(
      conversation.members.map((member) =>
        createNotification({
          recipientId: member.userId,
          actorId: user.id,
          type: "MESSAGE",
          title: conversation.title || "Yeni mesaj",
          body: `${user.displayName}: ${
            content.slice(0, 120) || "Bir görsel gönderdi."
          }`,
          href: `/app/mesajlar/${conversationId}`,
          idempotencyKey: `message:${message.id}:${member.userId}`,
        }),
      ),
    );
  });

  revalidatePath(`/app/mesajlar/${conversationId}`);
  revalidatePath("/app/mesajlar");
  return { resetKey: crypto.randomUUID() };
}
