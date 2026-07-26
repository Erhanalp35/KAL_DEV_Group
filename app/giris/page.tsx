import type { Metadata } from "next";
import { redirect } from "next/navigation";
import AuthShell from "@/components/auth/AuthShell";
import LoginForm from "@/components/auth/LoginForm";
import { getCurrentUser } from "@/lib/auth/current-user";
import { isGoogleAuthConfigured } from "@/lib/auth/google-auth";

export const metadata: Metadata = {
  title: "Giriş Yap | KAL DEV",
  description: "KAL DEV hesabına güvenli biçimde giriş yap.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ dogrulama?: string | string[] }>;
}) {
  const currentUser = await getCurrentUser();
  const params = await searchParams;
  const verificationValue = Array.isArray(params.dogrulama)
    ? params.dogrulama[0]
    : params.dogrulama;
  const verificationStatus = [
    "basarili",
    "gecersiz",
    "suresi-doldu",
  ].includes(verificationValue ?? "")
    ? (verificationValue as "basarili" | "gecersiz" | "suresi-doldu")
    : undefined;

  if (
    currentUser &&
    currentUser.accountStatus !== "SUSPENDED" &&
    currentUser.accountStatus !== "DELETED"
  ) {
    redirect("/app");
  }

  return (
    <AuthShell
      eyebrow="Hesabına dön"
      title="Tekrar hoş geldin."
      description="Projelerine, ekiplerine ve KAL DEV topluluğuna kaldığın yerden devam et."
    >
      <LoginForm
        googleEnabled={isGoogleAuthConfigured()}
        verificationStatus={verificationStatus}
      />
    </AuthShell>
  );
}
