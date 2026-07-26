import { getPrisma } from "@/lib/prisma";

const STALE_PARTICIPANT_MS = 45_000;

export async function touchVoiceParticipant(roomId: string, userId: string) {
  return getPrisma().voiceRoomParticipant.updateMany({
    where: { roomId, userId, isActive: true },
    data: { lastSeenAt: new Date() },
  });
}

export async function leaveVoiceRoom(roomId: string, userId: string) {
  const prisma = getPrisma();

  await prisma.voiceRoomParticipant.updateMany({
    where: { roomId, userId, isActive: true },
    data: {
      isActive: false,
      leftAt: new Date(),
      cameraOn: false,
      screenOn: false,
    },
  });

  const remaining = await prisma.voiceRoomParticipant.count({
    where: { roomId, isActive: true },
  });

  if (remaining === 0) {
    await prisma.voiceRoom.updateMany({
      where: { id: roomId, isActive: true },
      data: { isActive: false, closedAt: new Date() },
    });
  }
}

export async function closeAbandonedVoiceRooms() {
  const prisma = getPrisma();
  const staleBefore = new Date(Date.now() - STALE_PARTICIPANT_MS);

  await prisma.voiceRoomParticipant.updateMany({
    where: { isActive: true, lastSeenAt: { lt: staleBefore } },
    data: {
      isActive: false,
      leftAt: new Date(),
      cameraOn: false,
      screenOn: false,
    },
  });

  await prisma.voiceRoom.updateMany({
    where: {
      isActive: true,
      participants: { none: { isActive: true } },
    },
    data: { isActive: false, closedAt: new Date() },
  });
}
