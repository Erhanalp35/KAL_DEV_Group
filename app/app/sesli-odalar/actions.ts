"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { compare, hash } from "bcryptjs";
import { requireCurrentUser } from "@/lib/auth/current-user";
import { getPrisma } from "@/lib/prisma";
import { leaveVoiceRoom } from "@/lib/voice/room-lifecycle";

export async function createVoiceRoomAction(formData: FormData) {
  const user = await requireCurrentUser();
  const title = String(formData.get("title") ?? "").trim().slice(0, 80);
  const description = String(formData.get("description") ?? "").trim().slice(0, 220);
  const privacyValue = String(formData.get("privacy") ?? "PUBLIC");
  const privacy = ["PUBLIC", "PASSWORD", "INVITE_ONLY"].includes(privacyValue)
    ? (privacyValue as "PUBLIC" | "PASSWORD" | "INVITE_ONLY")
    : "PUBLIC";
  const password = String(formData.get("password") ?? "");
  const capacity = Math.min(
    200,
    Math.max(2, Number(formData.get("capacity")) || 12),
  );
  if (title.length < 2 || (privacy === "PASSWORD" && password.length < 4)) return;

  const room = await getPrisma().voiceRoom.create({
    data: {
      ownerId: user.id,
      title,
      description: description || null,
      privacy,
      passwordHash: privacy === "PASSWORD" ? await hash(password, 12) : null,
      capacity,
      participants: { create: { userId: user.id, isMuted: true } },
    },
    select: { id: true },
  });
  revalidatePath("/app/sesli-odalar");
  redirect(`/app/sesli-odalar/${room.id}`);
}

export async function joinVoiceRoomAction(formData: FormData) {
  const user = await requireCurrentUser();
  const roomId = String(formData.get("roomId") ?? "");
  const password = String(formData.get("password") ?? "");
  const room = await getPrisma().voiceRoom.findFirst({
    where: { id: roomId, isActive: true },
    include: { _count: { select: { participants: { where: { isActive: true } } } } },
  });
  if (!room || room.privacy === "INVITE_ONLY" || room._count.participants >= room.capacity) return;
  if (room.privacy === "PASSWORD" && (!room.passwordHash || !(await compare(password, room.passwordHash)))) return;

  const existing = await getPrisma().voiceRoomParticipant.findFirst({
    where: { roomId, userId: user.id, isActive: true },
    select: { id: true },
  });
  if (!existing) {
    await getPrisma().voiceRoomParticipant.create({
      data: { roomId, userId: user.id, isMuted: true },
    });
  }
  revalidatePath("/app/sesli-odalar");
  redirect(`/app/sesli-odalar/${roomId}`);
}

export async function leaveVoiceRoomAction(formData: FormData) {
  const user = await requireCurrentUser();
  const roomId = String(formData.get("roomId") ?? "");
  await leaveVoiceRoom(roomId, user.id);
  revalidatePath("/app/sesli-odalar");
  redirect("/app/sesli-odalar");
}
