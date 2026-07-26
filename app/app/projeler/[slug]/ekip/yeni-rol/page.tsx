import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/auth";
import TeamPageHeader from "@/components/team/TeamPageHeader";
import TeamRoleForm from "@/components/team/TeamRoleForm";
import { getProjectManagementAccess } from "@/lib/team/permissions";
import { createTeamRoleAction } from "@/app/app/ekip-bul/actions";

export const metadata: Metadata = {
  title: "Yeni Ekip Rolü",
};

export default async function NewTeamRolePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/giris");
  }

  const { slug } = await params;
  const project = await getProjectManagementAccess(slug, session.user.id);

  if (!project) {
    notFound();
  }

  const createAction = createTeamRoleAction.bind(null, project.slug);

  return (
    <div className="mx-auto max-w-[980px]">
      <TeamPageHeader
        eyebrow="Yeni Ekip İlanı"
        title={`${project.title} için rol aç`}
        description="İhtiyaç duyduğun rolü, beklentilerini ve çalışma düzenini tanımla."
        backHref={`/app/projeler/${project.slug}/ekip`}
      />
      {project.visibility !== "PUBLIC" ? (
        <div className="mt-5 rounded-[15px] border border-amber-400/15 bg-amber-500/[0.07] px-4 py-3 text-sm leading-6 text-amber-200">
          Bu proje herkese açık olmadığı için oluşturduğun rol Ekip Bul
          listesinde görünmez. Rolü yayınlamadan önce proje görünürlüğünü
          herkese açık yapabilirsin.
        </div>
      ) : null}
      <TeamRoleForm
        action={createAction}
        mode="create"
        cancelHref={`/app/projeler/${project.slug}/ekip`}
        defaults={{
          title: "",
          roleType: "GAME_DEVELOPER",
          description: "",
          responsibilities: "",
          requirements: "",
          experienceLevel: "ANY",
          workType: "REMOTE",
          commitment: "HOBBY",
          openings: 1,
        }}
      />
    </div>
  );
}

