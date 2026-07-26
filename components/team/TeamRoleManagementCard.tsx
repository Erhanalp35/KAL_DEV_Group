import Link from "next/link";
import { ArrowUpRight, Edit3, Lock } from "lucide-react";
import { closeTeamRoleAction } from "@/app/app/ekip-bul/actions";
import type { ProjectTeamManagementData } from "@/lib/team/queries";
import {
  ExperienceBadge,
  OpeningsBadge,
  RoleTypeBadge,
  WorkTypeBadge,
} from "./TeamRoleBadges";
import TeamConfirmDialog from "./TeamConfirmDialog";

export default function TeamRoleManagementCard({
  role,
  projectSlug,
}: {
  role: ProjectTeamManagementData["roles"][number];
  projectSlug: string;
}) {
  return (
    <article className="rounded-[18px] border border-white/[0.065] bg-white/[0.025] p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-zinc-200">{role.title}</p>
          <p className="mt-1 text-[10px] text-zinc-600">
            {role.isOpen ? "Başvuruya açık" : "Başvuruya kapalı"}
          </p>
        </div>
        <OpeningsBadge
          openings={role.openings}
          filledOpenings={role.filledOpenings}
        />
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        <RoleTypeBadge value={role.roleType} />
        <ExperienceBadge value={role.experienceLevel} />
        <WorkTypeBadge value={role.workType} />
      </div>

      <div className="mt-4 flex items-center justify-between gap-3 border-t border-white/[0.055] pt-3">
        <span className="text-[11px] text-zinc-500">
          {role._count.applications} bekleyen başvuru
        </span>
        <Link
          href={`/app/projeler/${projectSlug}/basvurular?rol=${role.id}&durum=PENDING`}
          className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-violet-300 transition-colors hover:text-violet-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/65"
        >
          Başvuruları Gör
          <ArrowUpRight aria-hidden="true" size={13} />
        </Link>
      </div>

      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        <Link
          href={`/app/projeler/${projectSlug}/ekip/${role.id}/duzenle`}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-[12px] border border-white/[0.08] bg-white/[0.035] px-3 text-xs font-semibold text-zinc-300 transition-colors hover:bg-white/[0.07] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/65"
        >
          <Edit3 aria-hidden="true" size={14} />
          Düzenle
        </Link>

        {role.isOpen ? (
          <TeamConfirmDialog
            id={`close-role-${role.id}`}
            kind="close"
            triggerLabel="Rolü Kapat"
            title="Rolü başvurulara kapatmak istiyor musun?"
            description="İlan Ekip Bul listesinden kaldırılacak. Mevcut başvurular ve takım kayıtları korunacak."
            confirmLabel="Rolü Kapat"
            pendingLabel="Kapatılıyor..."
            action={closeTeamRoleAction}
            hiddenFields={{
              roleId: role.id,
              projectSlug,
            }}
          />
        ) : (
          <span className="inline-flex h-10 items-center justify-center gap-2 rounded-[12px] border border-white/[0.055] bg-white/[0.02] px-3 text-xs text-zinc-600">
            <Lock aria-hidden="true" size={14} />
            Kapalı
          </span>
        )}
      </div>
    </article>
  );
}

