import { NextResponse } from "next/server";
import {
  createEmailVerification,
  isEmailVerificationCoolingDown,
  sendVerificationEmail,
} from "@/lib/auth/email-verification";
import { getPrisma } from "@/lib/prisma";
import { getPublicApplicationOrigin } from "@/lib/security/public-origin";
import { verificationEmailSchema } from "@/lib/validation/auth";

const GENERIC_SUCCESS_MESSAGE =
  "Hesap doğrulama bekliyorsa yeni bağlantı e-posta adresine gönderildi.";

export async function POST(request: Request) {
  const contentLength = Number(request.headers.get("content-length") ?? 0);

  if (contentLength > 2_000) {
    return NextResponse.json(
      { message: "İstek izin verilen boyutu aşıyor." },
      { status: 413 },
    );
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { message: "İstek biçimi doğrulanamadı." },
      { status: 400 },
    );
  }

  const parsedInput = verificationEmailSchema.safeParse(body);

  if (!parsedInput.success) {
    return NextResponse.json(
      { message: parsedInput.error.issues[0]?.message ?? "E-postayı kontrol edin." },
      { status: 400 },
    );
  }

  const user = await getPrisma().user.findUnique({
    where: { email: parsedInput.data.email },
    select: { email: true, emailVerified: true },
  });

  if (
    !user ||
    user.emailVerified ||
    (await isEmailVerificationCoolingDown(user.email))
  ) {
    return NextResponse.json({ message: GENERIC_SUCCESS_MESSAGE });
  }

  try {
    const verificationUrl = await createEmailVerification(
      user.email,
      getPublicApplicationOrigin(request),
    );
    const locale = request.headers.get("x-kaldev-language") === "tr" ? "tr" : "en";
    await sendVerificationEmail(user.email, verificationUrl, locale);

    return NextResponse.json({
      message: GENERIC_SUCCESS_MESSAGE,
      verificationUrl:
        process.env.NODE_ENV === "production" ? undefined : verificationUrl,
    });
  } catch (error) {
    if (
      error instanceof Error &&
      [
        "EMAIL_PROVIDER_UNAVAILABLE",
        "EMAIL_DELIVERY_FAILED",
        "PUBLIC_APPLICATION_URL_UNAVAILABLE",
      ].includes(error.message)
    ) {
      return NextResponse.json(
        {
          message:
            "Doğrulama e-postası şu anda gönderilemiyor. Lütfen kısa süre sonra tekrar deneyin.",
        },
        { status: 503 },
      );
    }

    console.error("Doğrulama e-postası yeniden gönderilemedi:", error);

    return NextResponse.json(
      { message: "Doğrulama isteği tamamlanamadı." },
      { status: 500 },
    );
  }
}
