import { NextResponse } from "next/server";
import { DatabaseConfigurationError } from "@/lib/prisma";
import {
  RegistrationError,
  registerUser,
} from "@/lib/auth/register-user";
import { hashClientIp } from "@/lib/security/client-ip";
import { registerInputSchema } from "@/lib/validation/auth";
import {
  createEmailVerification,
  sendVerificationEmail,
} from "@/lib/auth/email-verification";
import { getPublicApplicationOrigin } from "@/lib/security/public-origin";

const REGISTRATION_ERRORS: Record<string, string> = {
  EMAIL_EXISTS: "Bu e-posta adresiyle zaten bir hesap bulunuyor.",
  USERNAME_EXISTS: "Bu kullanıcı adı daha önce alınmış.",
  IP_LIMIT_REACHED:
    "Bu bağlantı üzerinden en fazla 3 hesap oluşturabilirsiniz.",
  REGISTRATION_CONFLICT:
    "Kayıt sırasında geçici bir çakışma oluştu. Lütfen tekrar deneyin.",
};

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { message: "Kayıt isteğinin biçimi doğrulanamadı." },
      { status: 400 },
    );
  }

  try {
    const contentLength = Number(request.headers.get("content-length") ?? 0);

    if (contentLength > 10_000) {
      return NextResponse.json(
        { message: "Kayıt isteği izin verilen boyutu aşıyor." },
        { status: 413 },
      );
    }

    const parsedInput = registerInputSchema.safeParse(body);

    if (!parsedInput.success) {
      return NextResponse.json(
        {
          message: "Lütfen form alanlarını kontrol edin.",
          fieldErrors: parsedInput.error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }

    const ipHash = hashClientIp(request);
    const user = await registerUser(parsedInput.data, ipHash);
    const verificationUrl = await createEmailVerification(
      user.email,
      getPublicApplicationOrigin(request),
    );
    const locale = request.headers.get("x-kaldev-language") === "tr" ? "tr" : "en";
    const delivery = await sendVerificationEmail(user.email, verificationUrl, locale);

    return NextResponse.json(
      {
        message: delivery.delivered
          ? "Hesabın oluşturuldu. E-posta adresine gönderilen doğrulama bağlantısını aç."
          : "Hesabın oluşturuldu. Yerel geliştirme doğrulama bağlantısını aç.",
        verificationUrl:
          process.env.NODE_ENV === "production" ? undefined : verificationUrl,
      },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof RegistrationError) {
      return NextResponse.json(
        { message: REGISTRATION_ERRORS[error.code] },
        { status: 409 },
      );
    }

    if (error instanceof DatabaseConfigurationError) {
      return NextResponse.json(
        { message: "Kayıt sistemi henüz veritabanına bağlanmamış." },
        { status: 503 },
      );
    }

    if (
      error instanceof Error &&
      ["CLIENT_IP_UNAVAILABLE", "IP_HASH_SECRET_UNAVAILABLE"].includes(
        error.message,
      )
    ) {
      console.error("Kayıt güvenlik yapılandırması tamamlanamadı:", error.message);

      return NextResponse.json(
        {
          message:
            "Kayıt güvenlik ayarları şu anda kullanılamıyor. Lütfen kısa süre sonra tekrar deneyin.",
        },
        { status: 503 },
      );
    }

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
            "Hesap oluşturuldu ancak doğrulama e-postası gönderilemedi. Lütfen daha sonra yeniden doğrulama iste.",
        },
        { status: 503 },
      );
    }

    console.error("Kullanıcı kaydı tamamlanamadı:", error);

    return NextResponse.json(
      { message: "Kayıt sırasında beklenmeyen bir hata oluştu." },
      { status: 500 },
    );
  }
}
