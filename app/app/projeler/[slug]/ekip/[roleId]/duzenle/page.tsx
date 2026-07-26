import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/auth";
import { getPrisma } from "@/lib/prisma";
import TeamPageHeader from "@/components/team/TeamPageHeader";
import TeamRoleForm from "@/components/team/TeamRoleForm";
import { getProjectManagementAccess } from "@/lib/team/permissions";
import { teamEntityIdSchema } from "@/lib/team/validation";
import { updateTeamRoleAction } from "@/app/app/ekip-bul/actions";

export const metadata: Metadata = {
  title: "Ekip Rolünü Düzenle",
};

export default async function EditTeamRolePage({
  params,
}: {
  params: Promise<{ slug: string; roleId: string }>;
}) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/giris");
  }

  const { slug, roleId } = await params;
  const parsedRoleId = teamEntityIdSchema.safeParse(roleId);

  if (!parsedRoleId.success) {
    notFound();
  }

  const project = await getProjectManagementAccess(slug, session.user.id);

  if (!project) {
    notFound();
  }

  const role = await getPrisma().projectRole.findFirst({
    where: { id: parsedRoleId.data, projectId: project.id },
    select: {
      id: true,
      title: true,
      roleType: true,
      description: true,
      responsibilities: true,
      requirements: true,
      experienceLevel: true,
      workType: true,
      commitment: true,
      openings: true,
    },
  });

  if (!role) {
    notFound();
  }

  const updateAction = updateTeamRoleAction.bind(
    null,
    project.slug,
    role.id,
  );

  return (
    <div className="mx-auto max-w-[980px]">
      <TeamPageHeader
        eyebrow="Ekip İlanı Düzenleme"
        title={role.title}
        description="Rolün kapsamını, beklentilerini ve kontenjanını güncelle."
        backHref={`/app/projeler/${project.slug}/ekip`}
      />
      <TeamRoleForm
        action={updateAction}
        mode="edit"
        cancelHref={`/app/projeler/${project.slug}/ekip`}
        defaults={role}
      />
    </div>
  );
}

