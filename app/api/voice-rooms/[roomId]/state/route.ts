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

  await prisma.voiceRoomParticipant.updateMany({
    where: { roomId, userId: targetUserId, isActive: true },
    data: cleanData,
  });

  return NextResponse.json({ ok: true });
}
