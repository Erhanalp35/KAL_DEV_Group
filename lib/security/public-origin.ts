import { canTrustForwardedHeaders } from "@/lib/security/client-ip";

function getFirstHeaderValue(value: string | null) {
  return value?.split(",")[0]?.trim() || null;
}

function parseOrigin(value: string | null | undefined, protocol = "https") {
  const candidate = getFirstHeaderValue(value ?? null);

  if (!candidate) {
    return null;
  }

  try {
    const url = new URL(
      candidate.includes("://") ? candidate : `${protocol}://${candidate}`,
    );

    if (!["http:", "https:"].includes(url.protocol)) {
      return null;
    }

    return url.origin;
  } catch {
    return null;
  }
}

function isLocalOrigin(origin: string) {
  const hostname = new URL(origin).hostname;

  return hostname === "localhost" || hostname === "127.0.0.1" || hostname === "::1";
}

function getConfiguredPublicOrigin() {
  const candidates = [
    process.env.COOLIFY_URL,
    process.env.COOLIFY_FQDN,
    process.env.APP_URL,
    process.env.AUTH_URL,
    process.env.NEXTAUTH_URL,
  ];

  for (const candidate of candidates) {
    const origin = parseOrigin(candidate);

    if (
      origin &&
      (process.env.NODE_ENV !== "production" || !isLocalOrigin(origin))
    ) {
      return origin;
    }
  }

  return null;
}

export function getPublicApplicationOrigin(request: Request) {
  const configuredOrigin = getConfiguredPublicOrigin();

  if (configuredOrigin) {
    return configuredOrigin;
  }

  if (canTrustForwardedHeaders()) {
    const forwardedHost = getFirstHeaderValue(
      request.headers.get("x-forwarded-host"),
    );
    const forwardedProtocol =
      getFirstHeaderValue(request.headers.get("x-forwarded-proto")) ?? "https";
    const forwardedOrigin = parseOrigin(forwardedHost, forwardedProtocol);

    if (forwardedOrigin) {
      return forwardedOrigin;
    }
  }

  const requestOrigin = parseOrigin(request.url);

  if (
    requestOrigin &&
    (process.env.NODE_ENV !== "production" || !isLocalOrigin(requestOrigin))
  ) {
    return requestOrigin;
  }

  if (process.env.NODE_ENV === "development") {
    return "http://localhost:3000";
  }

  throw new Error("PUBLIC_APPLICATION_URL_UNAVAILABLE");
}
