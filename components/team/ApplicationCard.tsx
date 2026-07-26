import Link from "next/link";
import { ArrowUpRight, CalendarClock, Gamepad2 } from "lucide-react";
import { withdrawApplicationAction } from "@/app/app/ekip-bul/actions";
import { formatTeamDate } from "@/lib/team/format";
import type { MyApplicationCardData } from "@/lib/team/queries";
import ApplicationStatusBadge from "./ApplicationStatusBadge";
import { RoleTypeBadge } from "./TeamRoleBadges";
import TeamConfirmDialog from "./TeamConfirmDialog";

export default function ApplicationCard({
  application,
}: {
  application: MyApplicationCardData;
}) {
  return (
    <article className="rounded-[20px] border border-white/[0.07] bg-white/[0.03] p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <Link
            href={`/app/projeler/${application.role.project.slug}`}
            className="inline-flex max-w-full items-center gap-1.5 text-[11px] font-semibold text-violet-400 transition-colors hover:text-violet-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/65"
          >
            <Gamepad2 aria-hidden="true" size={13} />
            <span className="truncate">{application.role.project.title}</span>
          </Link>
          <h3 className="mt-2 text-lg font-semibold text-zinc-100">
            {application.role.title}
          </h3>
        </div>
        <ApplicationStatusBadge status={application.status} />
      </div>

      <div className="mt-4 flex flex-wrap gap-1.5">
        <RoleTypeBadge value={application.role.roleType} />
        <span className="inline-flex min-h-7 items-center rounded-lg border border-white/[0.075] bg-white/[0.035] px-2.5 py-1 text-[10px] text-zinc-400">
          {application.role.project.engine}
        </span>
        <span className="inline-flex min-h-7 items-center rounded-lg border border-white/[0.075] bg-white/[0.035] px-2.5 py-1 text-[10px] text-zinc-400">
          {application.role.project.category}
        </span>
      </div>

      <dl className="mt-4 grid gap-2 border-t border-white/[0.055] pt-4 sm:grid-cols-2">
        <DateItem
          label="Başvuru tarihi"
          value={formatTeamDate(application.createdAt)}
        />
        <DateItem
          label="Son güncelleme"
          value={formatTeamDate(application.updatedAt)}
        />
      </dl>

      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
        <Link
          href={`/app/ekip-bul/${application.role.id}`}
          className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-[12px] border border-white/[0.08] bg-white/[0.035] px-3 text-xs font-semibold text-zinc-300 transition-colors hover:bg-white/[0.07] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/65"
        >
          İlanı Gör
          <ArrowUpRight aria-hidden="true" size={14} />
        </Link>
        <Link
          href={`/app/projeler/${application.role.project.slug}`}
          className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-[12px] border border-white/[0.08] bg-white/[0.025] px-3 text-xs font-medium text-zinc-500 transition-colors hover:bg-white/[0.06] hover:text-zinc-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/65"
        >
          Projeyi Gör
        </Link>
      </div>

      {application.status === "PENDING" ? (
        <div className="mt-2">
          <TeamConfirmDialog
            id={`withdraw-application-${application.id}`}
            kind="withdraw"
            triggerLabel="Başvuruyu Geri Çek"
            title="Başvurunu geri çekmek istiyor musun?"
            description="Başvuru bekleyenler listesinden kaldırılacak. İlan açık kaldığı sürece daha sonra yeniden başvurabilirsin."
            confirmLabel="Geri Çek"
            pendingLabel="Geri çekiliyor..."
            action={withdrawApplicationAction}
            hiddenFields={{ applicationId: application.id }}
            triggerClassName="inline-flex h-10 w-full items-center justify-center gap-2 rounded-[12px] border border-white/[0.07] bg-white/[0.02] px-3 text-xs font-medium text-zinc-500 transition-colors duration-200 hover:bg-white/[0.055] hover:text-zinc-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/65"
          />
        </div>
      ) : null}
    </article>
  );
}

function DateItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center gap-2">
      <CalendarClock aria-hidden="true" size={13} className="text-zinc-600" />
      <span>
        <span className="block text-[9px] text-zinc-600">{label}</span>
        <span className="mt-0.5 block text-[11px] font-medium text-zinc-400">
          {value}
        </span>
      </span>
    </div>
  );
}

