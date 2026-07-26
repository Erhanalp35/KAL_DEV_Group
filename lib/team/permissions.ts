import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { getPrisma } from "@/lib/prisma";

export async function requireAuthenticatedUserId() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/giris");
  }

  return session.user.id;
}

export async function getProjectManagementAccess(
  slug: string,
  userId: string,
) {
  const project = await getPrisma().project.findUnique({
    where: { slug },
    select: {
      id: true,
      slug: true,
      title: true,
      ownerId: true,
      visibility: true,
      teamSize: true,
      maxTeamSize: true,
      members: {
        where: {
          userId,
          isActive: true,
          memberRole: "MANAGER",
        },
        select: { id: true },
        take: 1,
      },
    },
  });

  if (
    !project ||
    (project.ownerId !== userId && project.members.length === 0)
  ) {
    return null;
  }

  return {
    id: project.id,
    slug: project.slug,
    title: project.title,
    ownerId: project.ownerId,
    visibility: project.visibility,
    teamSize: project.teamSize,
    maxTeamSize: project.maxTeamSize,
    isOwner: project.ownerId === userId,
  };
}

