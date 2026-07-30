import { NextResponse } from "next/server";
import { Prisma } from "@/generated/prisma/client";
import { requireCurrentUser } from "@/lib/auth/current-user";
import { getPrisma } from "@/lib/prisma";

type VoiceStatePayload = {
  targetUserId?: string;
  isMuted?: boolean;
  isDeafened?: boolean;
  isServerMuted?: boolean;
  isServerDeafened?: boolean;
  isSpeaking?: boolean;
  cameraOn?: boolean;
  screenOn?: boolean;
};

function booleanValue(value: unknown) {
  return typeof value === "boolean" ? value : undefined;
}

const STALE_SCREEN_OWNER_MS = 45_000;

function isTransactionConflict(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "P2034"
  );
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ roomId: string }> },
) {
  const user = await requireCurrentUser();
  const { roomId } = await params;
  const payload = (await request.json().catch(() => ({}))) as VoiceStatePayload;
  const targetUserId = String(payload.targetUserId ?? user.id);
  const prisma = getPrisma();
  const room = await prisma.voiceRoom.findFirst({
    where: {
      id: roomId,
      isActive: true,
      participants: { some: { userId: user.id, isActive: true } },
    },
    select: { ownerId: true },
  });

  if (!room) {
    return NextResponse.json({ message: "Sesli oda bulunamadı." }, { status: 404 });
  }

  const isSelfUpdate = targetUserId === user.id;
  const isOwnerUpdate = room.ownerId === user.id;

  if (!isSelfUpdate && !isOwnerUpdate) {
    return NextResponse.json(
      { message: "Bu katılımcıyı yönetme yetkin yok." },
      { status: 403 },
    );
  }

  const data = isSelfUpdate
    ? {
        isMuted: booleanValue(payload.isMuted),
        isDeafened: booleanValue(payload.isDeafened),
        isSpeaking: booleanValue(payload.isSpeaking),
        cameraOn: booleanValue(payload.cameraOn),
        screenOn: booleanValue(payload.screenOn),
      }
    : {
        isServerMuted: booleanValue(payload.isServerMuted),
        isServerDeafened: booleanValue(payload.isServerDeafened),
      };

  const cleanData = Object.fromEntries(
    Object.entries(data).filter(([, value]) => value !== undefined),
  );

  if (
    ("isDeafened" in cleanData && cleanData.isDeafened === true) ||
    ("isServerDeafened" in cleanData && cleanData.isServerDeafened === true)
  ) {
    if (isSelfUpdate) cleanData.isMuted = true;
    if (!isSelfUpdate) cleanData.isServerMuted = true;
  }

  if (isSelfUpdate && cleanData.screenOn === true) {
    let result: "updated" | "busy" | "missing" | null = null;

    for (let attempt = 0; attempt < 2 && result === null; attempt += 1) {
      try {
        result = await prisma.$transaction(
          async (transaction) => {
            const staleBefore = new Date(
              Date.now() - STALE_SCREEN_OWNER_MS,
            );

            await transaction.voiceRoomParticipant.updateMany({
              where: {
                roomId,
                isActive: true,
                lastSeenAt: { lt: staleBefore },
              },
              data: {
                isActive: false,
                leftAt: new Date(),
                cameraOn: false,
                screenOn: false,
              },
            });

            const activeShare =
              await transaction.voiceRoomParticipant.findFirst({
                where: {
                  roomId,
                  isActive: true,
                  screenOn: true,
                  userId: { not: user.id },
                },
                select: { id: true },
              });

            if (activeShare) {
              return "busy" as const;
            }

            const updated =
              await transaction.voiceRoomParticipant.updateMany({
                where: {
                  roomId,
                  userId: targetUserId,
                  isActive: true,
                },
                data: cleanData,
              });

            return updated.count > 0
              ? ("updated" as const)
              : ("missing" as const);
          },
          {
            isolationLevel:
              Prisma.TransactionIsolationLevel.Serializable,
          },
        );
      } catch (error) {
        if (isTransactionConflict(error) && attempt === 0) {
          continue;
        }

        console.error("Ekran paylaşımı durumu kaydedilemedi.", error);
        return NextResponse.json(
          {
            message:
              "Ekran paylaşımı şu anda başlatılamadı. Lütfen tekrar dene.",
          },
          { status: 503 },
        );
      }
    }

    if (result === "busy") {
      return NextResponse.json(
        { message: "Bu odada zaten bir ekran paylaşımı açık." },
        { status: 409 },
      );
    }

    if (result !== "updated") {
      return NextResponse.json(
        { message: "Sesli oda katılımın artık etkin değil." },
        { status: 409 },
      );
    }
  } else {
    await prisma.voiceRoomParticipant.updateMany({
      where: { roomId, userId: targetUserId, isActive: true },
      data: cleanData,
    });
  }

  return NextResponse.json({ ok: true });
}
