import Link from "next/link";
import {
  ArrowUpRight,
  CalendarClock,
  ExternalLink,
  UserRound,
} from "lucide-react";
import {
  acceptApplicationAction,
  rejectApplicationAction,
} from "@/app/app/ekip-bul/actions";
import { formatTeamDate } from "@/lib/team/format";
import type { ApplicantCardData } from "@/lib/team/queries";
import ApplicationStatusBadge from "./ApplicationStatusBadge";
import { RoleTypeBadge } from "./TeamRoleBadges";
import TeamConfirmDialog from "./TeamConfirmDialog";

export default function ApplicantCard({
  application,
  projectSlug,
}: {
  application: ApplicantCardData;
  projectSlug: string;
}) {
  const applicantName =
    application.applicant.displayName || application.applicant.username;

  return (
    <article className="rounded-[20px] border border-white/[0.07] bg-white/[0.03] p-4 sm:p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 items-center gap-3">
          {application.applicant.avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={application.applicant.avatarUrl}
              alt={`${applicantName} profil görseli`}
              className="h-12 w-12 shrink-0 rounded-[15px] object-cover"
            />
          ) : (
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[15px] border border-violet-300/10 bg-violet-500/[0.11] text-sm font-bold text-violet-200">
              {applicantName.charAt(0).toLocaleUpperCase("tr-TR")}
            </span>
          )}
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold text-zinc-200">
              {applicantName}
            </span>
            <span className="mt-0.5 block truncate text-[10px] text-zinc-600">
              @{application.applicant.username} ·{" "}
              {application.applicant.kalCode}
            </span>
          </span>
        </div>
        <ApplicationStatusBadge status={application.status} />
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <RoleTypeBadge value={application.role.roleType} />
        <span className="text-xs font-semibold text-zinc-300">
          {application.role.title}
        </span>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <TextBlock label="Başvuru mesajı" content={application.message} />
        <TextBlock
          label="Deneyim özeti"
          content={application.experienceSummary}
        />
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-white/[0.055] pt-4">
        <span className="inline-flex items-center gap-1.5 text-[10px] text-zinc-600">
          <CalendarClock aria-hidden="true" size={12} />
          {formatTeamDate(application.createdAt)}
        </span>
        {application.portfolioUrl ? (
          <a
            href={application.portfolioUrl}
            target="_blank"
            rel="noreferrer noopener"
            className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-violet-300 transition-colors hover:text-violet-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/65"
          >
            Portföyü Aç
            <ExternalLink aria-hidden="true" size={13} />
          </a>
        ) : (
          <span className="inline-flex items-center gap-1.5 text-[10px] text-zinc-600">
            <UserRound aria-hidden="true" size={12} />
            Portföy bağlantısı eklenmemiş
          </span>
        )}
      </div>

      {application.status === "PENDING" ? (
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          <TeamConfirmDialog
            id={`accept-application-${application.id}`}
            kind="accept"
            triggerLabel="Kabul Et"
            title="Başvuruyu kabul etmek istiyor musun?"
            description={`${applicantName} projeye “${application.role.title}” rolüyle aktif takım üyesi olarak eklenecek.`}
            confirmLabel="Kabul Et"
            pendingLabel="Kabul ediliyor..."
            action={acceptApplicationAction}
            hiddenFields={{
              applicationId: application.id,
              projectSlug,
            }}
          />
          <TeamConfirmDialog
            id={`reject-application-${application.id}`}
            kind="reject"
            triggerLabel="Reddet"
            title="Başvuruyu reddetmek istiyor musun?"
            description={`${applicantName} tarafından gönderilen başvuru reddedilecek. Bu işlem takım üyeliği oluşturmaz.`}
            confirmLabel="Reddet"
            pendingLabel="Reddediliyor..."
            action={rejectApplicationAction}
            hiddenFields={{
              applicationId: application.id,
              projectSlug,
            }}
          />
        </div>
      ) : (
        <Link
          href={`/app/ekip-bul/${application.role.id}`}
          className="mt-4 inline-flex items-center gap-1.5 text-[11px] font-semibold text-zinc-500 transition-colors hover:text-zinc-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/65"
        >
          İlanı Gör
          <ArrowUpRight aria-hidden="true" size={13} />
        </Link>
      )}
    </article>
  );
}

function TextBlock({ label, content }: { label: string; content: string }) {
  return (
    <section className="min-w-0 rounded-[15px] border border-white/[0.055] bg-white/[0.02] p-3.5">
      <h4 className="text-[10px] font-bold uppercase tracking-[0.1em] text-zinc-600">
        {label}
      </h4>
      <p className="mt-2 whitespace-pre-wrap break-words text-xs leading-6 text-zinc-400">
        {content}
      </p>
    </section>
  );
}
