import Link from "next/link";
import {
  ArrowUpRight,
  CalendarClock,
  CheckCircle2,
  Gamepad2,
  UserRound,
} from "lucide-react";
import { formatTeamDate } from "@/lib/team/format";
import type { TeamRoleCardData } from "@/lib/team/queries";
import ApplicationStatusBadge from "./ApplicationStatusBadge";
import {
  CommitmentBadge,
  ExperienceBadge,
  OpeningsBadge,
  RoleTypeBadge,
  WorkTypeBadge,
} from "./TeamRoleBadges";

export default function TeamRoleCard({
  role,
  viewerId,
}: {
  role: TeamRoleCardData;
  viewerId: string;
}) {
  const isOwner = role.project.ownerId === viewerId;
  const isMember = role.project.members.length > 0;
  const application = role.applications[0];
  const ownerName =
    role.project.owner.displayName || role.project.owner.username;

  return (
    <article className="group flex h-full min-w-0 flex-col rounded-[22px] border border-white/[0.07] bg-white/[0.03] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.025)] transition-[transform,border-color,background-color,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:border-violet-400/20 hover:bg-white/[0.04] hover:shadow-[0_20px_55px_rgba(0,0,0,0.18)] motion-reduce:transform-none">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <Link
            href={`/app/projeler/${role.project.slug}`}
            className="inline-flex max-w-full items-center gap-1.5 text-[11px] font-semibold text-violet-400 transition-colors hover:text-violet-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/65"
          >
            <Gamepad2 aria-hidden="true" size={13} className="shrink-0" />
            <span data-user-content className="truncate">{role.project.title}</span>
          </Link>
          <h3 data-user-content className="mt-2 text-lg font-semibold tracking-[-0.025em] text-zinc-100">
            {role.title}
          </h3>
        </div>
        <OpeningsBadge
          openings={role.openings}
          filledOpenings={role.filledOpenings}
        />
      </div>

      <p data-user-content className="mt-3 line-clamp-3 text-sm leading-6 text-zinc-500">
        {role.description}
      </p>

      <div className="mt-4 flex flex-wrap gap-1.5">
        <RoleTypeBadge value={role.roleType} />
        <ExperienceBadge value={role.experienceLevel} />
        <WorkTypeBadge value={role.workType} />
        <CommitmentBadge value={role.commitment} />
      </div>

      <div className="mt-5 grid grid-cols-2 gap-2 border-t border-white/[0.06] pt-4">
        <Meta label="Motor" value={role.project.engine} />
        <Meta label="Kategori" value={role.project.category} />
      </div>

      <div className="mt-4 flex min-w-0 items-center gap-3 rounded-[14px] border border-white/[0.055] bg-white/[0.022] p-2.5">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[11px] bg-violet-500/[0.1] text-xs font-bold text-violet-200">
          {ownerName.charAt(0).toLocaleUpperCase("tr-TR")}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-xs font-medium text-zinc-300">
            {ownerName}
          </span>
          <span className="mt-0.5 block truncate text-[10px] text-zinc-600">
            Proje sahibi · @{role.project.owner.username}
          </span>
        </span>
        <span className="inline-flex shrink-0 items-center gap-1 text-[10px] text-zinc-600">
          <CalendarClock aria-hidden="true" size={12} />
          {formatTeamDate(role.createdAt)}
        </span>
      </div>

      <div className="mt-auto pt-4">
        {application ? (
          <div className="mb-3 flex items-center justify-between gap-2 rounded-[13px] border border-white/[0.055] bg-white/[0.02] px-3 py-2">
            <span className="text-[11px] text-zinc-500">Başvuru durumun</span>
            <ApplicationStatusBadge status={application.status} />
          </div>
        ) : isOwner ? (
          <p className="mb-3 flex items-center gap-1.5 text-[11px] text-zinc-500">
            <UserRound aria-hidden="true" size={13} />
            Bu ilan senin projen için oluşturuldu.
          </p>
        ) : isMember ? (
          <p className="mb-3 flex items-center gap-1.5 text-[11px] text-emerald-400">
            <CheckCircle2 aria-hidden="true" size={13} />
            Bu projenin takım üyesisin.
          </p>
        ) : null}

        <Link
          href={`/app/ekip-bul/${role.id}`}
          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-[14px] border border-white/[0.085] bg-white/[0.04] px-4 text-sm font-semibold text-zinc-200 transition-[border-color,background-color,color] duration-200 hover:border-violet-400/20 hover:bg-violet-500/[0.09] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/65"
        >
          İlanı İncele
          <ArrowUpRight
            aria-hidden="true"
            size={16}
            className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transform-none"
          />
        </Link>
      </div>
    </article>
  );
}

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <span className="block text-[10px] text-zinc-600">{label}</span>
      <span className="mt-0.5 block truncate text-xs font-medium text-zinc-300">
        {value}
      </span>
    </div>
  );
}
