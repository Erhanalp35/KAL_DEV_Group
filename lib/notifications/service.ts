import type { NotificationType, Prisma } from "@/generated/prisma/client";
import { getPrisma } from "@/lib/prisma";

type CreateNotificationInput = {
  recipientId: string;
  actorId?: string;
  type: NotificationType;
  title: string;
  body: string;
  href?: string;
  idempotencyKey: string;
  metadata?: Prisma.InputJsonValue;
  transaction?: Prisma.TransactionClient;
};

export async function createNotification(input: CreateNotificationInput) {
  if (input.recipientId === input.actorId) {
    return null;
  }

  const prisma = input.transaction ?? getPrisma();
  const preferences = await prisma.userSettings.findUnique({
    where: { userId: input.recipientId },
    select: {
      notifyApplications: true,
      notifyProjectInvites: true,
      notifyComments: true,
      notifyReactions: true,
      notifyFollows: true,
      notifyMessages: true,
    },
  });

  const allowed =
    !preferences ||
    (input.type.startsWith("APPLICATION") &&
      preferences.notifyApplications) ||
    (input.type === "PROJECT_INVITE" && preferences.notifyProjectInvites) ||
    (input.type === "COMMENT" && preferences.notifyComments) ||
    (input.type === "REACTION" && preferences.notifyReactions) ||
    (input.type === "FOLLOW" && preferences.notifyFollows) ||
    (input.type === "MESSAGE" && preferences.notifyMessages) ||
    input.type === "MODERATION" ||
    input.type === "SYSTEM";

  if (!allowed) {
    return null;
  }

  return prisma.notification.upsert({
    where: { idempotencyKey: input.idempotencyKey },
    create: {
      recipientId: input.recipientId,
      actorId: input.actorId,
      type: input.type,
      title: input.title.slice(0, 120),
      body: input.body.slice(0, 300),
      href: input.href,
      metadata: input.metadata,
      idempotencyKey: input.idempotencyKey,
    },
    update: {},
    select: { id: true },
  });
}
