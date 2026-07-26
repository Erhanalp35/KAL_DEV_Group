import { createHmac } from "node:crypto";
import { isIP } from "node:net";

const LOCAL_DEVELOPMENT_HASH_SECRET =
  "kaldev-local-registration-ip-hash-v1";

function normalizeIpCandidate(candidate: string) {
  const value = candidate.trim();

  if (value.startsWith("[")) {
    const closingBracket = value.indexOf("]");

    if (closingBracket > 1) {
      return value.slice(1, closingBracket);
    }
  }

  const ipv4WithPort = value.match(/^(\d{1,3}(?:\.\d{1,3}){3}):\d+$/);

  return ipv4WithPort?.[1] ?? value;
}

function getFirstValidIp(value: string | null) {
  if (!value || value.length > 512) {
    return null;
  }

  for (const candidate of value.split(",")) {
    const normalized = normalizeIpCandidate(candidate);

    if (isIP(normalized)) {
      return normalized;
    }
  }

  return null;
}

export function getTrustedClientIp(request: Request) {
  const trustedProxyProvider = process.env.TRUSTED_PROXY_PROVIDER;
  const isCoolifyProxy = Boolean(
    process.env.COOLIFY_FQDN?.trim() || process.env.COOLIFY_URL?.trim(),
  );
  const providerHeader =
    trustedProxyProvider === "cloudflare"
      ? "cf-connecting-ip"
      : trustedProxyProvider === "vercel"
        ? "x-vercel-forwarded-for"
        : null;

  if (providerHeader) {
    const providerIp = getFirstValidIp(request.headers.get(providerHeader));

    if (providerIp) {
      return providerIp;
    }
  }

  const canTrustForwardedFor =
    process.env.TRUST_PROXY_HEADERS === "true" ||
    isCoolifyProxy ||
    process.env.NODE_ENV === "development";

  if (canTrustForwardedFor) {
    const forwardedIp = getFirstValidIp(
      request.headers.get("x-forwarded-for"),
    );

    if (forwardedIp) {
      return forwardedIp;
    }

    const realIp = getFirstValidIp(request.headers.get("x-real-ip"));

    if (realIp) {
      return realIp;
    }
  }

  return process.env.NODE_ENV === "development" ? "127.0.0.1" : null;
}

export function hashClientIp(request: Request) {
  const clientIp = getTrustedClientIp(request);
  const hashSecret =
    process.env.AUTH_SECRET?.trim() ||
    (process.env.NODE_ENV === "development"
      ? LOCAL_DEVELOPMENT_HASH_SECRET
      : null);

  if (!clientIp) {
    throw new Error("CLIENT_IP_UNAVAILABLE");
  }

  if (!hashSecret) {
    throw new Error("IP_HASH_SECRET_UNAVAILABLE");
  }

  return createHmac("sha256", hashSecret).update(clientIp).digest("hex");
}
