import { NextResponse } from "next/server";
import type { Prisma } from "@/generated/prisma/client";
import { requireCurrentUser } from "@/lib/auth/current-user";
import { getPrisma } from "@/lib/prisma";

const SIGNAL_TYPES = new Set(["offer", "answer", "ice", "restart-request"]);
const MAX_SIGNAL_AGE_MS = 30_000;
const SIGNAL_RETENTION_MS = 5 * 60_000;

type SignalPayload = {
  toUserId?: unknown;
  type?: unknown;
  payload?: unknown;
};

async function requireActiveParticipant(roomId: string, userId: string) {
  return getPrisma().voiceRoomParticipant.findFirst({
    where: { roomId, userId, isActive: true, room: { isActive: true } },
    select: { id: true },
  });
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ roomId: string }> },
) {
  const user = await requireCurrentUser();
  const { roomId } = await params;
  const participant = await requireActiveParticipant(roomId, user.id);

  if (!participant) {
    return NextResponse.json(
      { message: "Bu sesli odaya erişimin bulunmuyor." },
      { status: 403 },
    );
  }

  const requestedAfter = new URL(request.url).searchParams.get("after");
  const parsedAfter = requestedAfter ? new Date(requestedAfter) : null;
  const minimumAfter = new Date(Date.now() - MAX_SIGNAL_AGE_MS);
  const after =
    parsedAfter && !Number.isNaN(parsedAfter.getTime()) && parsedAfter > minimumAfter
      ? parsedAfter
      : minimumAfter;

  const signals = await getPrisma().voiceRoomSignal.findMany({
    where: {
      roomId,
      toUserId: user.id,
      createdAt: { gte: after },
    },
    orderBy: [{ createdAt: "asc" }, { id: "asc" }],
    take: 100,
    select: {
      id: true,
      fromUserId: true,
      type: true,
      payload: true,
      createdAt: true,
    },
  });

  return NextResponse.json({ signals });
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ roomId: string }> },
) {
  const user = await requireCurrentUser();
  const { roomId } = await params;
  const participant = await requireActiveParticipant(roomId, user.id);

  if (!participant) {
    return NextResponse.json(
      { message: "Bu sesli odaya erişimin bulunmuyor." },
      { status: 403 },
    );
  }

  const body = (await request.json().catch(() => ({}))) as SignalPayload;
  const toUserId =
    typeof body.toUserId === "string" ? body.toUserId.trim() : "";
  const type = typeof body.type === "string" ? body.type : "";

  if (
    !toUserId ||
    toUserId === user.id ||
    !SIGNAL_TYPES.has(type) ||
    body.payload === undefined
  ) {
    return NextResponse.json(
      { message: "Geçersiz ses bağlantısı isteği." },
      { status: 400 },
    );
  }

  const target = await requireActiveParticipant(roomId, toUserId);
  if (!target) {
    return NextResponse.json(
      { message: "Katılımcı artık odada değil." },
      { status: 404 },
    );
  }

  const prisma = getPrisma();
  await prisma.$transaction([
    prisma.voiceRoomSignal.create({
      data: {
        roomId,
        fromUserId: user.id,
        toUserId,
        type,
        payload: body.payload as Prisma.InputJsonValue,
      },
    }),
    prisma.voiceRoomSignal.deleteMany({
      where: {
        createdAt: { lt: new Date(Date.now() - SIGNAL_RETENTION_MS) },
      },
    }),
  ]);

  return NextResponse.json({ ok: true });
}
