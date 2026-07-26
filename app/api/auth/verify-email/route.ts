import { NextResponse } from "next/server";
import { getPrisma } from "@/lib/prisma";
import { getVerificationTokenHash } from "@/lib/auth/email-verification";

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const token = requestUrl.searchParams.get("token");
  const email = requestUrl.searchParams
    .get("email")
    ?.trim()
    .toLocaleLowerCase("tr-TR");

  if (!token || !email) {
    return NextResponse.redirect(
      new URL("/giris?dogrulama=gecersiz", requestUrl.origin),
    );
  }

  const prisma = getPrisma();
  const tokenHash = getVerificationTokenHash(token);
  const verification = await prisma.verificationToken.findUnique({
    where: { token: tokenHash },
  });

  if (
    !verification ||
    verification.identifier !== email ||
    verification.expires.getTime() < Date.now()
  ) {
    return NextResponse.redirect(
      new URL("/giris?dogrulama=suresi-doldu", requestUrl.origin),
    );
  }

  await prisma.$transaction([
    prisma.user.update({
      where: { email },
      data: { emailVerified: new Date() },
    }),
    prisma.verificationToken.deleteMany({
      where: { identifier: email },
    }),
  ]);

  return NextResponse.redirect(
    new URL("/giris?dogrulama=basarili", requestUrl.origin),
  );
}
