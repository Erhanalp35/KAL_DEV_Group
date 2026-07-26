import type { Metadata } from "next";
import { redirect } from "next/navigation";
import AuthShell from "@/components/auth/AuthShell";
import RegisterForm from "@/components/auth/RegisterForm";
import { getCurrentUser } from "@/lib/auth/current-user";
import { isGoogleAuthConfigured } from "@/lib/auth/google-auth";

export const metadata: Metadata = {
  title: "Kayıt Ol | KAL DEV",
  description: "KAL DEV topluluğuna katıl ve üretmeye başla.",
};

export default async function RegisterPage() {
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
      eyebrow="Topluluğa katıl"
      title="KAL DEV hesabını oluştur."
      description="Projelerini paylaş, doğru ekibi bul ve üretimini görünür kıl."
    >
      <RegisterForm googleEnabled={isGoogleAuthConfigured()} />
    </AuthShell>
  );
}
