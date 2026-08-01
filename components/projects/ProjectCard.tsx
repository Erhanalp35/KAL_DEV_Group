import Link from "next/link";
import {
  ArrowUpRight,
  CalendarClock,
  Gamepad2,
  Layers3,
  Palette,
  Users,
} from "lucide-react";
import type { ProjectCardData } from "@/lib/projects/queries";
import { formatProjectDate } from "@/lib/projects/format";
import { ProjectStatusBadge, ProjectVisibilityBadge } from "./ProjectBadges";
import ProjectOwnerActions from "./ProjectOwnerActions";

export default function ProjectCard({
  project,
  mode,
}: {
  project: ProjectCardData;
  mode: "mine" | "discover";
}) {
  const openPositions = Math.max(project.maxTeamSize - project.teamSize, 0);
  const ProjectKindIcon = project.kind === "GAME" ? Gamepad2 : Palette;

  return (
    <article className="group relative flex min-h-[340px] flex-col rounded-[22px] border border-white/[0.075] bg-white/[0.032] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.025)] transition-[transform,background-color,border-color,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:border-violet-400/20 hover:bg-white/[0.045] hover:shadow-[0_20px_46px_rgba(0,0,0,0.2)] motion-reduce:transform-none">
      <div className="relative h-20 overflow-hidden rounded-[16px] border border-white/[0.06] bg-[#10111a]">
        <span className="absolute -left-10 -top-14 h-36 w-40 rounded-full bg-violet-600/[0.25] blur-[45px] transition-transform duration-300 ease-out group-hover:scale-110 motion-reduce:transform-none" />
        <span className="absolute -right-12 -top-10 h-32 w-40 rounded-full bg-blue-600/[0.17] blur-[48px]" />
        <span className="absolute inset-0 opacity-[0.08] [background-image:linear-gradient(rgba(255,255,255,.18)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.18)_1px,transparent_1px)] [background-size:24px_24px]" />
        <div className="relative flex h-full items-end justify-between gap-3 p-3">
          <div className="flex flex-wrap gap-1.5">
            <ProjectStatusBadge status={project.status} />
            {mode === "mine" ? (
              <ProjectVisibilityBadge visibility={project.visibility} />
            ) : null}
          </div>
          {mode === "mine" ? (
            <ProjectOwnerActions
              projectId={project.id}
              slug={project.slug}
              title={project.title}
              status={project.status}
              visibility={project.visibility}
            />
          ) : null}
        </div>
      </div>

      <div className="flex flex-1 flex-col px-1 pb-1 pt-4">
        {mode === "discover" ? (
          <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-violet-400/80">
            @{project.owner.username}
          </p>
        ) : null}
        <Link
          data-user-content
          href={`/app/projeler/${project.slug}`}
          className="w-fit rounded-md text-lg font-semibold tracking-[-0.025em] text-zinc-100 transition-colors duration-200 hover:text-violet-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/65"
        >
          {project.title}
        </Link>
        <p data-user-content className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-zinc-500">
          {project.shortDescription}
        </p>

        <div className="mt-4 grid grid-cols-2 gap-2">
          <span className="flex min-w-0 items-center gap-2 rounded-[11px] bg-white/[0.03] px-2.5 py-2 text-[11px] text-zinc-400">
            <ProjectKindIcon
              aria-hidden="true"
              size={14}
              className="shrink-0 text-violet-400"
            />
            <span className="truncate">
              {project.kind === "GAME" ? "Oyun" : "Tasarım"} · {project.engine}
            </span>
          </span>
          <span className="flex min-w-0 items-center gap-2 rounded-[11px] bg-white/[0.03] px-2.5 py-2 text-[11px] text-zinc-400">
            <Layers3
              aria-hidden="true"
              size={14}
              className="shrink-0 text-blue-400"
            />
            <span className="truncate">{project.category}</span>
          </span>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] text-zinc-500">
          <span className="inline-flex items-center gap-1.5">
            <Users aria-hidden="true" size={14} />
            {project.teamSize}/{project.maxTeamSize} kişilik ekip
          </span>
          {mode === "discover" && openPositions > 0 ? (
            <span className="text-emerald-400">
              {openPositions} kişilik yer açık
            </span>
          ) : null}
          <span className="inline-flex items-center gap-1.5">
            <CalendarClock aria-hidden="true" size={14} />
            {formatProjectDate(project.updatedAt)}
          </span>
        </div>

        <Link
          href={`/app/projeler/${project.slug}`}
          className="mt-auto flex h-10 items-center justify-center gap-2 rounded-[13px] border border-white/[0.08] bg-white/[0.035] text-xs font-semibold text-zinc-300 transition-colors duration-200 hover:border-violet-400/20 hover:bg-violet-500/[0.09] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/65"
        >
          {mode === "mine" ? "Projeyi Aç" : "Projeyi İncele"}
          <ArrowUpRight aria-hidden="true" size={15} />
        </Link>
      </div>
    </article>
  );
}
