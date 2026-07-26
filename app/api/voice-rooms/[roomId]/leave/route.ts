import { NextResponse } from "next/server";
import { requireCurrentUser } from "@/lib/auth/current-user";
import { leaveVoiceRoom } from "@/lib/voice/room-lifecycle";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ roomId: string }> },
) {
  const user = await requireCurrentUser();
  const { roomId } = await params;
  await leaveVoiceRoom(roomId, user.id);
  return NextResponse.json({ ok: true });
}
