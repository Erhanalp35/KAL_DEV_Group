import { cache } from "react";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { getPrisma } from "@/lib/prisma";

export const getCurrentUser = cache(async () => {
  const session = await auth();

  if (!session?.user?.id) {
    return null;
  }

  const user = await getPrisma().user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      email: true,
      username: true,
      displayName: true,
      kalCode: true,
      avatarUrl: true,
      bannerUrl: true,
      bio: true,
      location: true,
      websiteUrl: true,
      portfolioUrl: true,
      githubUrl: true,
      skills: true,
      tools: true,
      platformRole: true,
      accountStatus: true,
      deletionRequestedAt: true,
      deletionScheduledAt: true,
      createdAt: true,
    },
  });

  const initialAdminEmail = process.env.INITIAL_ADMIN_EMAIL?.trim().toLowerCase();

  if (
    user &&
    initialAdminEmail &&
    user.email.toLowerCase() === initialAdminEmail &&
    user.platformRole !== "ADMIN"
  ) {
    return getPrisma().user.update({
      where: { id: user.id },
      data: { platformRole: "ADMIN" },
      select: {
        id: true,
        email: true,
        username: true,
        displayName: true,
        kalCode: true,
        avatarUrl: true,
        bannerUrl: true,
        bio: true,
        location: true,
        websiteUrl: true,
        portfolioUrl: true,
        githubUrl: true,
        skills: true,
        tools: true,
        platformRole: true,
        accountStatus: true,
        deletionRequestedAt: true,
        deletionScheduledAt: true,
        createdAt: true,
      },
    });
  }

  return user;
});

export async function requireCurrentUser() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/giris");
  }

  if (user.accountStatus === "SUSPENDED" || user.accountStatus === "DELETED") {
    redirect("/giris?bildirim=hesap-kullanilamiyor");
  }

  return user;
}

export async function requireModerator() {
  const user = await requireCurrentUser();

  if (user.platformRole !== "MODERATOR" && user.platformRole !== "ADMIN") {
    redirect("/app");
  }

  return user;
}

export async function requireAdmin() {
  const user = await requireCurrentUser();

  if (user.platformRole !== "ADMIN") {
    redirect("/app");
  }

  return user;
}
