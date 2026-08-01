import {
  CalendarClock,
  Gamepad2,
  Layers3,
  MonitorSmartphone,
  Users,
} from "lucide-react";
import { formatProjectDate } from "@/lib/projects/format";
import type { ProjectDetailsData } from "@/lib/projects/queries";
import { ProjectStatusBadge, ProjectVisibilityBadge } from "./ProjectBadges";
import ProjectOwnerActions from "./ProjectOwnerActions";

export default function ProjectDetails({
  project,
  isOwner,
}: {
  project: ProjectDetailsData;
  isOwner: boolean;
}) {
  const ownerName = project.owner.displayName || project.owner.username;

  return (
    <article>
      <header className="relative overflow-visible rounded-[24px] border border-white/[0.075] bg-white/[0.035] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.03)] backdrop-blur-xl sm:p-7">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-[24px]"
        >
          <span className="absolute -right-24 -top-36 h-80 w-80 rounded-full bg-blue-600/[0.09] blur-[90px]" />
          <span className="absolute -left-28 -top-40 h-80 w-80 rounded-full bg-violet-600/[0.13] blur-[90px]" />
        </div>

        <div className="relative">
          <div className="flex flex-wrap items-center gap-2">
            <ProjectStatusBadge status={project.status} />
            <ProjectVisibilityBadge visibility={project.visibility} />
          </div>

          <div className="mt-5 flex flex-col gap-5 xl:flex-row xl:items-start xl:justify-between">
            <div className="max-w-3xl">
              <h2 data-user-content className="text-[clamp(2rem,5vw,3.6rem)] font-bold leading-[1.04] tracking-[-0.05em] text-white">
                {project.title}
              </h2>
              <p className="mt-4 text-sm leading-6 text-zinc-400 sm:text-base">
                {project.shortDescription}
              </p>
            </div>

            {isOwner ? (
              <ProjectOwnerActions
                projectId={project.id}
                slug={project.slug}
                title={project.title}
                status={project.status}
                visibility={project.visibility}
                variant="detail"
              />
            ) : null}
          </div>

          <div className="mt-7 grid gap-3 border-t border-white/[0.06] pt-5 sm:grid-cols-2 xl:grid-cols-5">
            <InfoItem icon={Gamepad2} label="Oyun motoru" value={project.engine} />
            <InfoItem icon={Layers3} label="Kategori" value={project.category} />
            <InfoItem
              icon={MonitorSmartphone}
              label="Platformlar"
              value={project.platforms.join(", ")}
            />
            <InfoItem
              icon={Users}
              label="Ekip"
              value={`${project.teamSize}/${project.maxTeamSize} kişi`}
            />
            <InfoItem
              icon={CalendarClock}
              label="Son güncelleme"
              value={formatProjectDate(project.updatedAt)}
            />
          </div>
        </div>
      </header>

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1fr)_310px]">
        <section className="rounded-[22px] border border-white/[0.07] bg-white/[0.028] p-5 sm:p-7">
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-violet-400">
            Proje Hakkında
          </p>
          <h3 className="mt-2 text-xl font-semibold tracking-[-0.03em] text-zinc-100">
            Projenin hikâyesi ve hedefi
          </h3>
          <div data-user-content className="mt-5 whitespace-pre-wrap text-sm leading-7 text-zinc-400">
            {project.description}
          </div>
        </section>

        <aside className="rounded-[22px] border border-white/[0.07] bg-white/[0.028] p-5">
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-zinc-600">
            Proje Bilgileri
          </p>

          <div className="mt-4 flex items-center gap-3 rounded-[15px] border border-white/[0.06] bg-white/[0.025] p-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[13px] border border-violet-300/10 bg-violet-500/[0.12] text-sm font-bold text-violet-200">
              {ownerName.charAt(0).toLocaleUpperCase("tr-TR")}
            </span>
            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold text-zinc-200">
                {ownerName}
              </span>
              <span className="mt-0.5 block truncate text-[11px] text-zinc-500">
                @{project.owner.username}
              </span>
            </span>
          </div>

          <dl className="mt-5 space-y-4">
            <Definition
              term="Oluşturulma tarihi"
              value={formatProjectDate(project.createdAt)}
            />
            <Definition
              term="Son güncelleme"
              value={formatProjectDate(project.updatedAt)}
            />
            <Definition
              term="Yayın tarihi"
              value={
                project.publishedAt
                  ? formatProjectDate(project.publishedAt)
                  : "Henüz yayınlanmadı"
              }
            />
          </dl>

          <div className="mt-5 flex flex-wrap gap-1.5 border-t border-white/[0.06] pt-5">
            {project.platforms.map((platform) => (
              <span
                key={platform}
                className="rounded-lg border border-white/[0.07] bg-white/[0.035] px-2.5 py-1.5 text-[10px] font-medium text-zinc-400"
              >
                {platform}
              </span>
            ))}
          </div>
        </aside>
      </div>
    </article>
  );
}

function InfoItem({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Gamepad2;
  label: string;
  value: string;
}) {
  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[11px] bg-white/[0.045] text-violet-300">
        <Icon aria-hidden="true" size={16} />
      </span>
      <span className="min-w-0">
        <span className="block text-[10px] text-zinc-600">{label}</span>
        <span className="mt-0.5 block truncate text-xs font-medium text-zinc-300">
          {value}
        </span>
      </span>
    </div>
  );
}

function Definition({ term, value }: { term: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <dt className="text-xs text-zinc-600">{term}</dt>
      <dd className="text-right text-xs font-medium text-zinc-300">{value}</dd>
    </div>
  );
}
