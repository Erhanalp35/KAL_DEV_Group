import { NextResponse } from "next/server";
import { requireCurrentUser } from "@/lib/auth/current-user";
import { touchVoiceParticipant } from "@/lib/voice/room-lifecycle";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ roomId: string }> },
) {
  const user = await requireCurrentUser();
  const { roomId } = await params;
  const result = await touchVoiceParticipant(roomId, user.id);

  return NextResponse.json({ active: result.count > 0 });
}
