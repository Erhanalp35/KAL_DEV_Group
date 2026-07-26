import Link from "next/link";
import {
  ArrowUpRight,
  CalendarClock,
  CheckCircle2,
  Edit3,
  Gamepad2,
  Info,
  Lock,
  UserRound,
} from "lucide-react";
import type { ApplicationActionState } from "@/lib/team/types";
import { formatTeamDate } from "@/lib/team/format";
import type { TeamRoleDetailsData } from "@/lib/team/queries";
import ApplicationForm from "./ApplicationForm";
import ApplicationStatusBadge from "./ApplicationStatusBadge";
import {
  CommitmentBadge,
  ExperienceBadge,
  OpeningsBadge,
  RoleTypeBadge,
  WorkTypeBadge,
} from "./TeamRoleBadges";

export default function TeamRoleDetails({
  role,
  viewerId,
  applicationAction,
}: {
  role: TeamRoleDetailsData;
  viewerId: string;
  applicationAction: (
    state: ApplicationActionState,
    formData: FormData,
  ) => Promise<ApplicationActionState>;
}) {
  const isOwner = role.project.ownerId === viewerId;
  const isMember = role.project.members.length > 0;
  const application = role.applications[0];
  const remaining = Math.max(0, role.openings - role.filledOpenings);
  const canApply =
    role.project.visibility === "PUBLIC" &&
    role.isOpen &&
    remaining > 0 &&
    !isOwner &&
    !isMember &&
    application?.status !== "PENDING";
  const ownerName =
    role.project.owner.displayName || role.project.owner.username;

  return (
    <article>
      <header className="relative overflow-hidden rounded-[24px] border border-white/[0.075] bg-white/[0.035] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.03)] backdrop-blur-xl sm:p-7">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <span className="absolute -right-24 -top-36 h-80 w-80 rounded-full bg-blue-600/[0.08] blur-[90px]" />
          <span className="absolute -left-28 -top-40 h-80 w-80 rounded-full bg-violet-600/[0.12] blur-[90px]" />
        </div>

        <div className="relative">
          <div className="flex flex-wrap items-center gap-2">
            <RoleTypeBadge value={role.roleType} />
            <ExperienceBadge value={role.experienceLevel} />
            <OpeningsBadge
              openings={role.openings}
              filledOpenings={role.filledOpenings}
            />
          </div>

          <div className="mt-5 flex flex-col gap-5 xl:flex-row xl:items-start xl:justify-between">
            <div className="max-w-3xl">
              <Link
                href={`/app/projeler/${role.project.slug}`}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet-400 transition-colors hover:text-violet-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/65"
              >
                <Gamepad2 aria-hidden="true" size={14} />
                {role.project.title}
              </Link>
              <h2 className="mt-3 text-[clamp(2rem,5vw,3.5rem)] font-bold leading-[1.04] tracking-[-0.05em] text-white">
                {role.title}
              </h2>
              <p className="mt-4 text-sm leading-6 text-zinc-400 sm:text-base">
                {role.description}
              </p>
            </div>

            {isOwner ? (
              <Link
                href={`/app/projeler/${role.project.slug}/ekip/${role.id}/duzenle`}
                className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-[14px] border border-white/[0.09] bg-white/[0.045] px-4 text-sm font-semibold text-zinc-200 transition-colors duration-200 hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/65"
              >
                <Edit3 aria-hidden="true" size={16} />
                İlanı Düzenle
              </Link>
            ) : null}
          </div>

          <div className="mt-6 flex flex-wrap gap-2 border-t border-white/[0.06] pt-5">
            <WorkTypeBadge value={role.workType} />
            <CommitmentBadge value={role.commitment} />
            <span className="inline-flex min-h-7 items-center gap-1.5 rounded-lg border border-white/[0.075] bg-white/[0.035] px-2.5 py-1 text-[10px] font-semibold text-zinc-400">
              <CalendarClock aria-hidden="true" size={12} />
              {formatTeamDate(role.createdAt)} tarihinde yayınlandı
            </span>
          </div>
        </div>
      </header>

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-5">
          <ContentSection
            eyebrow="Rolün Kapsamı"
            title="Sorumluluklar"
            content={role.responsibilities}
          />
          <ContentSection
            eyebrow="Aranan Profil"
            title="Aranan özellikler"
            content={role.requirements}
          />

          <section className="rounded-[22px] border border-white/[0.07] bg-white/[0.028] p-5 sm:p-6">
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-violet-400">
              Proje Hakkında
            </p>
            <h3 className="mt-2 text-lg font-semibold tracking-[-0.025em] text-zinc-100">
              {role.project.title}
            </h3>
            <p className="mt-3 text-sm leading-6 text-zinc-500">
              {role.project.shortDescription}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="rounded-lg border border-white/[0.07] bg-white/[0.035] px-2.5 py-1.5 text-[10px] text-zinc-400">
                {role.project.engine}
              </span>
              <span className="rounded-lg border border-white/[0.07] bg-white/[0.035] px-2.5 py-1.5 text-[10px] text-zinc-400">
                {role.project.category}
              </span>
            </div>
            <Link
              href={`/app/projeler/${role.project.slug}`}
              className="mt-5 inline-flex items-center gap-2 text-xs font-semibold text-violet-300 transition-colors hover:text-violet-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/65"
            >
              Projeyi Görüntüle
              <ArrowUpRight aria-hidden="true" size={14} />
            </Link>
          </section>
        </div>

        <aside className="space-y-5">
          <section className="rounded-[22px] border border-white/[0.07] bg-white/[0.03] p-5">
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-zinc-600">
              Proje Sahibi
            </p>
            <div className="mt-4 flex items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] border border-violet-300/10 bg-violet-500/[0.12] text-sm font-bold text-violet-200">
                {ownerName.charAt(0).toLocaleUpperCase("tr-TR")}
              </span>
              <span className="min-w-0">
                <span className="block truncate text-sm font-semibold text-zinc-200">
                  {ownerName}
                </span>
                <span className="mt-0.5 block truncate text-[11px] text-zinc-500">
                  @{role.project.owner.username} · {role.project.owner.kalCode}
                </span>
              </span>
            </div>
          </section>

          <section className="rounded-[22px] border border-white/[0.07] bg-white/[0.03] p-5">
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-violet-400">
              Başvuru
            </p>
            <ApplicationPanel
              role={role}
              isOwner={isOwner}
              isMember={isMember}
              application={application}
              canApply={canApply}
              applicationAction={applicationAction}
            />
          </section>
        </aside>
      </div>
    </article>
  );
}

function ContentSection({
  eyebrow,
  title,
  content,
}: {
  eyebrow: string;
  title: string;
  content: string;
}) {
  return (
    <section className="rounded-[22px] border border-white/[0.07] bg-white/[0.028] p-5 sm:p-6">
      <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-violet-400">
        {eyebrow}
      </p>
      <h3 className="mt-2 text-lg font-semibold tracking-[-0.025em] text-zinc-100">
        {title}
      </h3>
      <div className="mt-4 whitespace-pre-wrap text-sm leading-7 text-zinc-400">
        {content}
      </div>
    </section>
  );
}

function ApplicationPanel({
  role,
  isOwner,
  isMember,
  application,
  canApply,
  applicationAction,
}: {
  role: TeamRoleDetailsData;
  isOwner: boolean;
  isMember: boolean;
  application: TeamRoleDetailsData["applications"][number] | undefined;
  canApply: boolean;
  applicationAction: (
    state: ApplicationActionState,
    formData: FormData,
  ) => Promise<ApplicationActionState>;
}) {
  if (isOwner) {
    return (
      <StatusMessage
        icon={UserRound}
        title="Bu ilan senin projen için oluşturuldu"
        description="Başvuruları proje yönetim alanından inceleyebilirsin."
      >
        <Link
          href={`/app/projeler/${role.project.slug}/basvurular?rol=${role.id}`}
          className="mt-4 inline-flex h-10 w-full items-center justify-center rounded-[13px] border border-white/[0.09] bg-white/[0.04] px-3 text-xs font-semibold text-zinc-200 transition-colors hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/65"
        >
          Başvuruları Gör
        </Link>
      </StatusMessage>
    );
  }

  if (isMember) {
    return (
      <StatusMessage
        icon={CheckCircle2}
        title="Bu projenin takım üyesisin"
        description="Aktif takım üyeleri aynı projeye yeniden başvuramaz."
        tone="success"
      />
    );
  }

  if (!role.isOpen || role.filledOpenings >= role.openings) {
    return (
      <StatusMessage
        icon={Lock}
        title="İlan başvuruya kapalı"
        description="Bu rol artık yeni başvuru kabul etmiyor."
      />
    );
  }

  if (application?.status === "PENDING") {
    return (
      <StatusMessage
        icon={Info}
        title="Başvurun değerlendiriliyor"
        description="Proje sahibi başvurunu incelediğinde durum burada güncellenecek."
      >
        <div className="mt-4">
          <ApplicationStatusBadge status={application.status} />
        </div>
      </StatusMessage>
    );
  }

  return (
    <>
      {application ? (
        <div className="mb-4 rounded-[14px] border border-white/[0.06] bg-white/[0.025] p-3">
          <p className="text-[11px] text-zinc-500">Önceki başvuru durumun</p>
          <div className="mt-2">
            <ApplicationStatusBadge status={application.status} />
          </div>
        </div>
      ) : null}
      {canApply ? <ApplicationForm action={applicationAction} /> : null}
    </>
  );
}

function StatusMessage({
  icon: Icon,
  title,
  description,
  tone = "neutral",
  children,
}: {
  icon: typeof Info;
  title: string;
  description: string;
  tone?: "neutral" | "success";
  children?: React.ReactNode;
}) {
  return (
    <div>
      <span
        className={`flex h-10 w-10 items-center justify-center rounded-[13px] ${
          tone === "success"
            ? "bg-emerald-500/[0.09] text-emerald-300"
            : "bg-violet-500/[0.09] text-violet-300"
        }`}
      >
        <Icon aria-hidden="true" size={18} />
      </span>
      <h3 className="mt-4 text-sm font-semibold text-zinc-200">{title}</h3>
      <p className="mt-1.5 text-xs leading-5 text-zinc-500">{description}</p>
      {children}
    </div>
  );
}

