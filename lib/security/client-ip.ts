import { createHmac } from "node:crypto";
import { isIP } from "node:net";

function getFirstValidIp(value: string | null) {
  if (!value || value.length > 512) {
    return null;
  }

  for (const candidate of value.split(",")) {
    const normalized = candidate.trim().replace(/^\[|\]$/g, "");

    if (isIP(normalized)) {
      return normalized;
    }
  }

  return null;
}

export function getTrustedClientIp(request: Request) {
  const trustedProxyProvider = process.env.TRUSTED_PROXY_PROVIDER;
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
  const hashSecret = process.env.AUTH_SECRET;

  if (!clientIp) {
    throw new Error("CLIENT_IP_UNAVAILABLE");
  }

  if (!hashSecret) {
    throw new Error("IP_HASH_SECRET_UNAVAILABLE");
  }

  return createHmac("sha256", hashSecret).update(clientIp).digest("hex");
}
