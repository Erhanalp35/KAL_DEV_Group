import Link from "next/link";
import {
  ArrowUpRight,
  BriefcaseBusiness,
  ClipboardList,
  Plus,
  Settings2,
  UsersRound,
} from "lucide-react";
import type { ProjectTeamOverviewData } from "@/lib/team/queries";
import {
  ExperienceBadge,
  OpeningsBadge,
  RoleTypeBadge,
} from "./TeamRoleBadges";

export default function ProjectTeamOverview({
  project,
  projectSlug,
  isOwner,
}: {
  project: ProjectTeamOverviewData;
  projectSlug: string;
  isOwner: boolean;
}) {
  const ownerName = project.owner.displayName || project.owner.username;

  return (
    <div className="mt-5 grid gap-5 xl:grid-cols-2">
      <section className="rounded-[22px] border border-white/[0.07] bg-white/[0.028] p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-violet-400">
              Takım
            </p>
            <h3 className="mt-2 text-lg font-semibold tracking-[-0.025em] text-zinc-100">
              Projeyi geliştiren ekip
            </h3>
          </div>
          {isOwner ? (
            <Link
              href={`/app/projeler/${projectSlug}/ekip`}
              className="inline-flex h-9 items-center gap-2 rounded-[11px] border border-white/[0.08] bg-white/[0.035] px-3 text-[11px] font-semibold text-zinc-300 transition-colors hover:bg-white/[0.07] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/65"
            >
              <Settings2 aria-hidden="true" size={14} />
              Ekibi Yönet
            </Link>
          ) : null}
        </div>

        <div className="mt-5 space-y-2.5">
          <MemberRow
            name={ownerName}
            username={project.owner.username}
            role="Proje Sahibi"
            isOwner
          />
          {project.members.map((member) => (
            <MemberRow
              key={member.id}
              name={member.user.displayName || member.user.username}
              username={member.user.username}
              role={member.displayRole}
            />
          ))}
        </div>

        {project.members.length === 0 ? (
          <p className="mt-4 rounded-[14px] border border-dashed border-white/[0.08] bg-white/[0.015] px-3.5 py-4 text-xs leading-5 text-zinc-600">
            Proje sahibinin dışında henüz aktif takım üyesi bulunmuyor.
          </p>
        ) : null}
      </section>

      <section className="rounded-[22px] border border-white/[0.07] bg-white/[0.028] p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-violet-400">
              Açık Roller
            </p>
            <h3 className="mt-2 text-lg font-semibold tracking-[-0.025em] text-zinc-100">
              Ekibe katılabileceğin alanlar
            </h3>
          </div>
          {isOwner ? (
            <Link
              href={`/app/projeler/${projectSlug}/ekip/yeni-rol`}
              className="inline-flex h-9 items-center gap-2 rounded-[11px] border border-violet-400/15 bg-violet-500/[0.09] px-3 text-[11px] font-semibold text-violet-200 transition-colors hover:bg-violet-500/[0.15] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/65"
            >
              <Plus aria-hidden="true" size={14} />
              Yeni Rol Aç
            </Link>
          ) : null}
        </div>

        {project.roles.length > 0 ? (
          <div className="mt-5 space-y-2.5">
            {project.roles.map((role) => (
              <Link
                key={role.id}
                href={`/app/ekip-bul/${role.id}`}
                className="group block rounded-[15px] border border-white/[0.06] bg-white/[0.02] p-3.5 transition-colors duration-200 hover:border-violet-400/15 hover:bg-white/[0.035] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/65"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <span className="text-sm font-semibold text-zinc-200">
                    {role.title}
                  </span>
                  <OpeningsBadge
                    openings={role.openings}
                    filledOpenings={role.filledOpenings}
                  />
                </div>
                <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                  <RoleTypeBadge value={role.roleType} />
                  <ExperienceBadge value={role.experienceLevel} />
                  <ArrowUpRight
                    aria-hidden="true"
                    size={14}
                    className="ml-auto text-zinc-600 transition-[color,transform] group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-violet-300 motion-reduce:transform-none"
                  />
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="mt-5 flex min-h-32 flex-col items-center justify-center rounded-[15px] border border-dashed border-white/[0.08] bg-white/[0.015] px-4 text-center">
            <BriefcaseBusiness
              aria-hidden="true"
              size={20}
              className="text-zinc-600"
            />
            <p className="mt-2 text-xs text-zinc-600">
              Bu projede şu anda açık rol bulunmuyor.
            </p>
          </div>
        )}

        {isOwner ? (
          <Link
            href={`/app/projeler/${projectSlug}/basvurular`}
            className="mt-4 inline-flex h-10 w-full items-center justify-center gap-2 rounded-[12px] border border-white/[0.08] bg-white/[0.03] px-3 text-xs font-semibold text-zinc-300 transition-colors hover:bg-white/[0.07] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/65"
          >
            <ClipboardList aria-hidden="true" size={15} />
            Gelen Başvurular
          </Link>
        ) : null}
      </section>
    </div>
  );
}

function MemberRow({
  name,
  username,
  role,
  isOwner = false,
}: {
  name: string;
  username: string;
  role: string;
  isOwner?: boolean;
}) {
  return (
    <div className="flex min-w-0 items-center gap-3 rounded-[15px] border border-white/[0.06] bg-white/[0.02] p-3">
      <span
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-[13px] text-sm font-bold ${
          isOwner
            ? "border border-amber-300/10 bg-amber-500/[0.08] text-amber-200"
            : "border border-violet-300/10 bg-violet-500/[0.1] text-violet-200"
        }`}
      >
        {name.charAt(0).toLocaleUpperCase("tr-TR")}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-semibold text-zinc-200">
          {name}
        </span>
        <span className="mt-0.5 block truncate text-[10px] text-zinc-600">
          @{username}
        </span>
      </span>
      <span className="inline-flex max-w-[45%] items-center gap-1.5 rounded-lg border border-white/[0.06] bg-white/[0.025] px-2.5 py-1.5 text-right text-[10px] font-medium text-zinc-400">
        <UsersRound aria-hidden="true" size={11} className="shrink-0" />
        <span className="truncate">{role}</span>
      </span>
    </div>
  );
}

