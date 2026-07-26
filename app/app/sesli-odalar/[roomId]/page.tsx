import { notFound } from "next/navigation";
import VoiceRoomExperience from "@/components/voice/VoiceRoomExperience";
import { requireCurrentUser } from "@/lib/auth/current-user";
import { getPrisma } from "@/lib/prisma";

export default async function VoiceRoomPage({
  params,
}: {
  params: Promise<{ roomId: string }>;
}) {
  const user = await requireCurrentUser();
  const { roomId } = await params;
  const room = await getPrisma().voiceRoom.findFirst({
    where: {
      id: roomId,
      isActive: true,
      participants: { some: { userId: user.id, isActive: true } },
    },
    include: {
      participants: {
        where: { isActive: true },
        orderBy: { joinedAt: "asc" },
        include: {
          user: {
            select: { id: true, displayName: true, avatarUrl: true, kalCode: true },
          },
        },
      },
    },
  });

  if (!room) notFound();

  return (
    <VoiceRoomExperience
      roomId={room.id}
      title={room.title}
      capacity={room.capacity}
      ownerId={room.ownerId}
      currentUserId={user.id}
      participants={room.participants.map((participant) => ({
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
      }))}
    />
  );
}
