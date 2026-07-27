import { NextResponse } from "next/server";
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

class ScreenShareBusyError extends Error {}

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
    try {
      await prisma.$transaction(async (transaction) => {
        await transaction.$queryRaw`
          SELECT pg_advisory_xact_lock(hashtext(${roomId}))
        `;
        const activeShare = await transaction.voiceRoomParticipant.findFirst({
          where: {
            roomId,
            isActive: true,
            screenOn: true,
            userId: { not: user.id },
          },
          select: { id: true },
        });

        if (activeShare) {
          throw new ScreenShareBusyError();
        }

        await transaction.voiceRoomParticipant.updateMany({
          where: { roomId, userId: targetUserId, isActive: true },
          data: cleanData,
        });
      });
    } catch (error) {
      if (error instanceof ScreenShareBusyError) {
        return NextResponse.json(
          { message: "Bu odada zaten bir ekran paylaşımı açık." },
          { status: 409 },
        );
      }
      throw error;
    }
  } else {
    await prisma.voiceRoomParticipant.updateMany({
      where: { roomId, userId: targetUserId, isActive: true },
      data: cleanData,
    });
  }

  return NextResponse.json({ ok: true });
}
