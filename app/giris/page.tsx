import type { Metadata } from "next";
import { redirect } from "next/navigation";
import AuthShell from "@/components/auth/AuthShell";
import LoginForm from "@/components/auth/LoginForm";
import { getCurrentUser } from "@/lib/auth/current-user";

export const metadata: Metadata = {
  title: "Giriş Yap | KAL DEV",
  description: "KAL DEV hesabına güvenli biçimde giriş yap.",
};

export default async function LoginPage() {
  const currentUser = await getCurrentUser();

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
      <LoginForm />
    </AuthShell>
  );
}
