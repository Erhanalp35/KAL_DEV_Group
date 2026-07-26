import type { Metadata } from "next";
import AppShell from "@/components/app/AppShell";
import { requireCurrentUser } from "@/lib/auth/current-user";
import { getPrisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Uygulama",
  description: "KAL DEV çalışma alanı.",
};

export default async function ApplicationLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await requireCurrentUser();
  const unreadNotificationCount = await getPrisma().notification.count({
    where: { recipientId: user.id, isRead: false },
  });

  return (
    <AppShell
      unreadNotificationCount={unreadNotificationCount}
      user={{
        name: user.displayName,
        username: user.username,
        kalCode: user.kalCode,
        image: user.avatarUrl,
        platformRole: user.platformRole,
      }}
    >
      {children}
    </AppShell>
  );
}
