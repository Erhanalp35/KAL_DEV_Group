import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ClipboardList, Plus } from "lucide-react";
import { auth } from "@/auth";
import TeamEmptyState from "@/components/team/TeamEmptyState";
import TeamMemberCard from "@/components/team/TeamMemberCard";
import TeamNotice from "@/components/team/TeamNotice";
import TeamPageHeader from "@/components/team/TeamPageHeader";
import TeamRoleManagementCard from "@/components/team/TeamRoleManagementCard";
import { getProjectTeamManagement } from "@/lib/team/queries";

export const metadata: Metadata = {
  title: "Proje Ekibi",
};

function getFirstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function ProjectTeamPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/giris");
  }

  const { slug } = await params;
  const project = await getProjectTeamManagement(slug, session.user.id);

  if (!project) {
    notFound();
  }

  const resolvedSearchParams = await searchParams;
  const openRoles = project.roles.filter((role) => role.isOpen);
  const closedRoles = project.roles.filter((role) => !role.isOpen);
  const activeMembers = project.members.filter(
    (member) => member.user.id !== project.ownerId,
  );

  return (
    <div>
      <TeamNotice
        code={getFirstValue(resolvedSearchParams.bildirim)}
      />
      <TeamPageHeader
        eyebrow="Proje Yönetimi"
        title={`${project.title} Ekibi`}
        description="Takım üyelerini, açık rolleri ve gelen başvuruları tek merkezden yönet."
        backHref={`/app/projeler/${project.slug}`}
        action={{
          href: `/app/projeler/${project.slug}/ekip/yeni-rol`,
          label: "Yeni Rol Aç",
          icon: Plus,
        }}
      />

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-[18px] border border-white/[0.07] bg-white/[0.025] p-4">
        <div>
          <p className="text-sm font-semibold text-zinc-200">
            Gelen Başvurular
          </p>
          <p className="mt-1 text-xs text-zinc-500">
            Adayları incele, kabul et veya reddet.
          </p>
        </div>
        <Link
          href={`/app/projeler/${project.slug}/basvurular`}
          className="inline-flex h-10 items-center gap-2 rounded-[12px] border border-violet-400/15 bg-violet-500/[0.09] px-3.5 text-xs font-semibold text-violet-200 transition-colors hover:bg-violet-500/[0.15] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/65"
        >
          <ClipboardList aria-hidden="true" size={15} />
          Başvuruları Yönet
        </Link>
      </div>

      <ManagementSection
        eyebrow="Takım Üyeleri"
        title={`${activeMembers.length + 1} aktif üye`}
      >
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          <TeamMemberCard
            projectSlug={project.slug}
            item={{
              kind: "owner",
              id: project.owner.id,
              displayName: project.owner.displayName,
              username: project.owner.username,
              kalCode: project.owner.kalCode,
              avatarUrl: project.owner.avatarUrl,
            }}
          />
          {activeMembers.map((member) => (
            <TeamMemberCard
              key={member.id}
              item={{ kind: "member", member }}
              projectSlug={project.slug}
            />
          ))}
        </div>
        {activeMembers.length === 0 ? (
          <p className="mt-3 text-xs leading-5 text-zinc-600">
            Proje sahibinin dışında henüz aktif takım üyesi yok. Bir başvuruyu
            kabul ettiğinde yeni üye burada görünecek.
          </p>
        ) : null}
      </ManagementSection>

      <ManagementSection
        eyebrow="Açık Roller"
        title={`${openRoles.length} aktif ilan`}
      >
        {openRoles.length > 0 ? (
          <div className="grid gap-3 lg:grid-cols-2">
            {openRoles.map((role) => (
              <TeamRoleManagementCard
                key={role.id}
                role={role}
                projectSlug={project.slug}
              />
            ))}
          </div>
        ) : (
          <TeamEmptyState
            title="Projede açık rol yok"
            description="Takımına yeni bir yetenek katmak için ilk ekip rolünü oluşturabilirsin."
            icon="add"
            action={{
              href: `/app/projeler/${project.slug}/ekip/yeni-rol`,
              label: "Yeni Rol Aç",
            }}
          />
        )}
      </ManagementSection>

      <ManagementSection
        eyebrow="Kapalı Roller"
        title={`${closedRoles.length} kapalı ilan`}
      >
        {closedRoles.length > 0 ? (
          <div className="grid gap-3 lg:grid-cols-2">
            {closedRoles.map((role) => (
              <TeamRoleManagementCard
                key={role.id}
                role={role}
                projectSlug={project.slug}
              />
            ))}
          </div>
        ) : (
          <TeamEmptyState
            title="Kapalı rol bulunmuyor"
            description="Kapatılan veya kontenjanı dolan roller burada listelenecek."
            icon="inbox"
          />
        )}
      </ManagementSection>
    </div>
  );
}

function ManagementSection({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-5 rounded-[22px] border border-white/[0.07] bg-white/[0.025] p-4 sm:p-6">
      <div className="mb-4">
        <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-violet-400">
          {eyebrow}
        </p>
        <h3 className="mt-1.5 text-lg font-semibold text-zinc-100">{title}</h3>
      </div>
      {children}
    </section>
  );
}

