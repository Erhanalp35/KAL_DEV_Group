"use server";

import { revalidatePath } from "next/cache";
import { requireCurrentUser } from "@/lib/auth/current-user";
import { getPrisma } from "@/lib/prisma";

export async function sendFriendRequestAction(formData: FormData) {
  const user = await requireCurrentUser();
  const kalCode = String(formData.get("kalCode") ?? "").trim().toUpperCase();

  if (!/^KD-\d{9}$/.test(kalCode) || kalCode === user.kalCode) return;

  const target = await getPrisma().user.findFirst({
    where: { kalCode, accountStatus: "ACTIVE" },
    select: { id: true },
  });
  if (!target) return;

  const existing = await getPrisma().friendship.findFirst({
    where: {
      OR: [
        { requesterId: user.id, addresseeId: target.id },
        { requesterId: target.id, addresseeId: user.id },
      ],
    },
    select: { id: true, status: true, requesterId: true },
  });

  if (existing?.status === "PENDING" && existing.requesterId === target.id) {
    await getPrisma().friendship.update({
      where: { id: existing.id },
      data: { status: "ACCEPTED" },
    });
  } else if (!existing) {
    await getPrisma().friendship.create({
      data: { requesterId: user.id, addresseeId: target.id },
    });
  }

  revalidatePath("/app/arkadaslar");
}

export async function respondFriendRequestAction(formData: FormData) {
  const user = await requireCurrentUser();
  const requestId = String(formData.get("requestId") ?? "");
  const intent = formData.get("intent") === "accept" ? "ACCEPTED" : "REJECTED";

  await getPrisma().friendship.updateMany({
    where: { id: requestId, addresseeId: user.id, status: "PENDING" },
    data: { status: intent },
  });
  revalidatePath("/app/arkadaslar");
}

export async function removeFriendAction(formData: FormData) {
  const user = await requireCurrentUser();
  const friendshipId = String(formData.get("friendshipId") ?? "");

  await getPrisma().friendship.deleteMany({
    where: {
      id: friendshipId,
      status: "ACCEPTED",
      OR: [{ requesterId: user.id }, { addresseeId: user.id }],
    },
  });
  revalidatePath("/app/arkadaslar");
}

