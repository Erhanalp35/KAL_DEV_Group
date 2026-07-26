import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/auth";
import TeamNotice from "@/components/team/TeamNotice";
import TeamPageHeader from "@/components/team/TeamPageHeader";
import TeamRoleDetails from "@/components/team/TeamRoleDetails";
import { getTeamRoleForViewer } from "@/lib/team/queries";
import { teamEntityIdSchema } from "@/lib/team/validation";
import { submitApplicationAction } from "../actions";

export const metadata: Metadata = {
  title: "Ekip İlanı",
};

export default async function TeamRoleDetailsPage({
  params,
  searchParams,
}: {
  params: Promise<{ roleId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/giris");
  }

  const { roleId } = await params;
  const parsedRoleId = teamEntityIdSchema.safeParse(roleId);

  if (!parsedRoleId.success) {
    notFound();
  }

  const role = await getTeamRoleForViewer(
    parsedRoleId.data,
    session.user.id,
  );

  if (!role) {
    notFound();
  }

  const resolvedSearchParams = await searchParams;
  const noticeValue = resolvedSearchParams.bildirim;
  const noticeCode = Array.isArray(noticeValue) ? noticeValue[0] : noticeValue;
  const applicationAction = submitApplicationAction.bind(null, role.id);

  return (
    <div>
      <TeamNotice code={noticeCode} />
      <TeamPageHeader
        eyebrow="Ekip İlanı"
        title="Rol Detayı"
        description="Rolün kapsamını, çalışma düzenini ve proje beklentilerini incele."
        backHref="/app/ekip-bul"
      />
      <div className="mt-5">
        <TeamRoleDetails
          role={role}
          viewerId={session.user.id}
          applicationAction={applicationAction}
        />
      </div>
    </div>
  );
}

