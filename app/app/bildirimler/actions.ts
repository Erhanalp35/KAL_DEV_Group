"use server";

import { revalidatePath } from "next/cache";
import { requireCurrentUser } from "@/lib/auth/current-user";
import { getPrisma } from "@/lib/prisma";

export async function markNotificationReadAction(formData: FormData) {
  const user = await requireCurrentUser();
  const notificationId = String(formData.get("notificationId") ?? "");

  if (notificationId) {
    await getPrisma().notification.updateMany({
      where: { id: notificationId, recipientId: user.id, isRead: false },
      data: { isRead: true, readAt: new Date() },
    });
  }

  revalidatePath("/app", "layout");
  revalidatePath("/app/bildirimler");
}

export async function markAllNotificationsReadAction() {
  const user = await requireCurrentUser();

  await getPrisma().notification.updateMany({
    where: { recipientId: user.id, isRead: false },
    data: { isRead: true, readAt: new Date() },
  });

  revalidatePath("/app", "layout");
  revalidatePath("/app/bildirimler");
}

