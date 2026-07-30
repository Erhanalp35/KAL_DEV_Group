import { NextResponse } from "next/server";
import { requireCurrentUser } from "@/lib/auth/current-user";
import { getPrisma } from "@/lib/prisma";

const DEFAULT_STUN_SERVERS: RTCIceServer[] = [
  { urls: "stun:stun.l.google.com:19302" },
  { urls: "stun:stun1.l.google.com:19302" },
];

const CLOUDFLARE_TURN_ENDPOINT =
  "https://rtc.live.cloudflare.com/v1/turn/keys";
const DEFAULT_CLOUDFLARE_TTL_SECONDS = 86_400;
const MAX_CLOUDFLARE_TTL_SECONDS = 172_800;

type IceProvider = "cloudflare" | "static" | "stun";

function getStaticTurnServer() {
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

function isCloudflareConfigured() {
  return Boolean(
    process.env.CLOUDFLARE_TURN_KEY_ID?.trim() &&
      process.env.CLOUDFLARE_TURN_API_TOKEN?.trim(),
  );
}

function getCloudflareTtl() {
  const configuredTtl = Number(process.env.CLOUDFLARE_TURN_TTL_SECONDS);

  if (!Number.isFinite(configuredTtl)) {
    return DEFAULT_CLOUDFLARE_TTL_SECONDS;
  }

  return Math.min(
    MAX_CLOUDFLARE_TTL_SECONDS,
    Math.max(60, Math.trunc(configuredTtl)),
  );
}

function isIceUrl(value: unknown): value is string {
  return (
    typeof value === "string" &&
    /^(?:stun|stuns|turn|turns):/i.test(value) &&
    !/:53(?:\?|$)/i.test(value)
  );
}

function normalizeIceServer(value: unknown): RTCIceServer | null {
  if (!value || typeof value !== "object") {
    return null;
  }

  const candidate = value as {
    urls?: unknown;
    username?: unknown;
    credential?: unknown;
  };
  const urls = Array.isArray(candidate.urls)
    ? candidate.urls.filter(isIceUrl)
    : isIceUrl(candidate.urls)
      ? candidate.urls
      : [];

  if (urls.length === 0) {
    return null;
  }

  const server: RTCIceServer = { urls };

  if (typeof candidate.username === "string") {
    server.username = candidate.username;
  }

  if (typeof candidate.credential === "string") {
    server.credential = candidate.credential;
  }

  return server;
}

async function getCloudflareIceServers() {
  const keyId = process.env.CLOUDFLARE_TURN_KEY_ID?.trim();
  const apiToken = process.env.CLOUDFLARE_TURN_API_TOKEN?.trim();

  if (!keyId || !apiToken) {
    return null;
  }

  try {
    const response = await fetch(
      `${CLOUDFLARE_TURN_ENDPOINT}/${encodeURIComponent(keyId)}/credentials/generate-ice-servers`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ ttl: getCloudflareTtl() }),
        cache: "no-store",
        signal: AbortSignal.timeout(8_000),
      },
    );

    if (!response.ok) {
      console.error(
        `Cloudflare TURN geçici kimlik isteği başarısız oldu: ${response.status}`,
      );
      return null;
    }

    const body = (await response.json()) as { iceServers?: unknown };

    if (!Array.isArray(body.iceServers)) {
      console.error("Cloudflare TURN yanıtında ICE sunucuları bulunamadı.");
      return null;
    }

    const iceServers = body.iceServers
      .map(normalizeIceServer)
      .filter((server): server is RTCIceServer => server !== null);

    return iceServers.length > 0 ? iceServers : null;
  } catch (error) {
    console.error(
      "Cloudflare TURN geçici kimliği alınamadı.",
      error instanceof Error ? error.message : "Bilinmeyen hata",
    );
    return null;
  }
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

  const cloudflareIceServers = await getCloudflareIceServers();
  const staticTurnServer = getStaticTurnServer();
  const cloudflareConfigured = isCloudflareConfigured();
  let provider: IceProvider = "stun";
  let iceServers = DEFAULT_STUN_SERVERS;
  let warning: string | undefined;

  if (cloudflareIceServers) {
    provider = "cloudflare";
    iceServers = [...DEFAULT_STUN_SERVERS, ...cloudflareIceServers];
  } else if (staticTurnServer) {
    provider = "static";
    iceServers = [...DEFAULT_STUN_SERVERS, staticTurnServer];
  } else if (cloudflareConfigured) {
    warning =
      "Cloudflare TURN kimliği alınamadı. Doğrudan bağlantı deneniyor.";
  }

  return NextResponse.json(
    {
      iceServers,
      relayConfigured: provider !== "stun",
      provider,
      warning,
    },
    {
      headers: {
        "Cache-Control": "private, no-store",
      },
    },
  );
}
