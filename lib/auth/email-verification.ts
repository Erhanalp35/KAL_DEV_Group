import { createHash, randomBytes } from "node:crypto";
import { getPrisma } from "@/lib/prisma";

const TOKEN_TTL_MS = 24 * 60 * 60 * 1000;

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

function getApplicationUrl() {
  return (
    process.env.APP_URL ??
    process.env.AUTH_URL ??
    process.env.NEXTAUTH_URL ??
    "http://localhost:3000"
  ).replace(/\/$/, "");
}

export async function createEmailVerification(email: string) {
  const token = randomBytes(32).toString("hex");
  const tokenHash = hashToken(token);
  const normalizedEmail = email.trim().toLocaleLowerCase("tr-TR");
  const prisma = getPrisma();

  await prisma.$transaction([
    prisma.verificationToken.deleteMany({
      where: { identifier: normalizedEmail },
    }),
    prisma.verificationToken.create({
      data: {
        identifier: normalizedEmail,
        token: tokenHash,
        expires: new Date(Date.now() + TOKEN_TTL_MS),
      },
    }),
  ]);

  return `${getApplicationUrl()}/api/auth/verify-email?token=${token}&email=${encodeURIComponent(normalizedEmail)}`;
}

export async function sendVerificationEmail(email: string, verificationUrl: string) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;

  if (!apiKey || !from) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("EMAIL_PROVIDER_UNAVAILABLE");
    }

    return { delivered: false as const };
  }

  let response: Response;

  try {
    response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "Idempotency-Key": `kaldev-email-verification-${hashToken(email + verificationUrl)}`,
      },
      body: JSON.stringify({
        from,
        to: [email],
        subject: "KAL DEV e-posta adresini doğrula",
        html: `
          <div style="font-family:Arial,sans-serif;background:#09090b;color:#f4f4f5;padding:32px">
            <div style="max-width:560px;margin:auto;background:#15121f;border:1px solid #312e45;border-radius:20px;padding:28px">
              <h1 style="font-size:24px;margin:0 0 12px">KAL DEV hesabını doğrula</h1>
              <p style="color:#b7b4c2;line-height:1.6">Hesabını kullanmaya başlamak için e-posta adresini doğrula.</p>
              <a href="${verificationUrl}" style="display:inline-block;margin-top:14px;background:#7c3aed;color:white;text-decoration:none;padding:13px 20px;border-radius:12px;font-weight:700">E-posta Adresimi Doğrula</a>
              <p style="color:#777382;font-size:12px;line-height:1.6;margin-top:22px">Bu bağlantı 24 saat geçerlidir. Bu hesabı sen oluşturmadıysan bu iletiyi yok sayabilirsin.</p>
            </div>
          </div>
        `,
        text: `KAL DEV hesabını doğrulamak için bağlantıyı aç: ${verificationUrl}`,
      }),
    });
  } catch (cause) {
    throw new Error("EMAIL_DELIVERY_FAILED", { cause });
  }

  if (!response.ok) {
    throw new Error("EMAIL_DELIVERY_FAILED");
  }

  return { delivered: true as const };
}

export function getVerificationTokenHash(token: string) {
  return hashToken(token);
}
