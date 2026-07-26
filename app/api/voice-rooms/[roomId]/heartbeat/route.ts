import { NextResponse } from "next/server";
import { requireCurrentUser } from "@/lib/auth/current-user";
import { getPrisma } from "@/lib/prisma";
import { touchVoiceParticipant } from "@/lib/voice/room-lifecycle";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ roomId: string }> },
) {
  const user = await requireCurrentUser();
  const { roomId } = await params;
  const result = await touchVoiceParticipant(roomId, user.id);

  if (result.count === 0) {
    return NextResponse.json({ active: false });
  }

  const room = await getPrisma().voiceRoom.findFirst({
    where: { id: roomId, isActive: true },
    select: {
      ownerId: true,
      participants: {
        where: { isActive: true },
        orderBy: { joinedAt: "asc" },
        select: {
          id: true,
          userId: true,
          isMuted: true,
          isDeafened: true,
          isServerMuted: true,
          isServerDeafened: true,
          isSpeaking: true,
          cameraOn: true,
          screenOn: true,
          user: {
            select: {
              displayName: true,
              kalCode: true,
              avatarUrl: true,
            },
          },
        },
      },
    },
  });

  return NextResponse.json({
    active: Boolean(room),
    ownerId: room?.ownerId,
    participants:
      room?.participants.map((participant) => ({
        id: participant.id,
        userId: participant.userId,
        displayName: participant.user.displayName,
        kalCode: participant.user.kalCode,
        avatarUrl: participant.user.avatarUrl,
        isMuted: participant.isMuted,
        isDeafened: participant.isDeafened,
        isServerMuted: participant.isServerMuted,
        isServerDeafened: participant.isServerDeafened,
        isSpeaking: participant.isSpeaking,
        cameraOn: participant.cameraOn,
        screenOn: participant.screenOn,
      })) ?? [],
  });
}
