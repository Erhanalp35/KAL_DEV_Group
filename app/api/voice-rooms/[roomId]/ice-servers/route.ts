import { NextResponse } from "next/server";
import { requireCurrentUser } from "@/lib/auth/current-user";
import { getPrisma } from "@/lib/prisma";

const DEFAULT_STUN_SERVERS: RTCIceServer[] = [
  { urls: "stun:stun.l.google.com:19302" },
  { urls: "stun:stun1.l.google.com:19302" },
];

function getTurnServer() {
  const urls = (process.env.TURN_URLS ?? "")
    .split(",")
    .map((url) => url.trim())
    .filter(
      (url) =>
        url.startsWith("turn:") ||
        url.startsWith("turns:"),
    );
  const username = process.env.TURN_USERNAME?.trim();
  const credential = process.env.TURN_CREDENTIAL?.trim();

  if (urls.length === 0 || !username || !credential) {
    return null;
  }

  return { urls, username, credential } satisfies RTCIceServer;
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ roomId: string }> },
) {
  const user = await requireCurrentUser();
  const { roomId } = await params;
  const participant = await getPrisma().voiceRoomParticipant.findFirst({
    where: {
      roomId,
      userId: user.id,
      isActive: true,
      room: { isActive: true },
    },
    select: { id: true },
  });

  if (!participant) {
    return NextResponse.json(
      { message: "Bu sesli odaya erişimin bulunmuyor." },
      { status: 403 },
    );
  }

  const turnServer = getTurnServer();

  return NextResponse.json(
    {
      iceServers: turnServer
        ? [...DEFAULT_STUN_SERVERS, turnServer]
        : DEFAULT_STUN_SERVERS,
      relayConfigured: Boolean(turnServer),
    },
    {
      headers: {
        "Cache-Control": "private, no-store",
      },
    },
  );
}
