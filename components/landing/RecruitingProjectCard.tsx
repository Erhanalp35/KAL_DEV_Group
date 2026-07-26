import type { CSSProperties } from "react";
import {
  ArrowUpRight,
  Code2,
  Layers3,
  UserPlus,
  Users,
} from "lucide-react";

export type RecruitingProject = {
  slug: string;
  name: string;
  description: string;
  engine: string;
  genre: string;
  teamSize: number;
  roles: string[];
  avatars: string[];
  status: "Yeni" | "3 Açık Rol";
  tone: "unreal" | "unity" | "godot";
};

const PROJECT_COVERS: Record<RecruitingProject["tone"], string> = {
  unreal: "from-[#241442] via-[#141b3a] to-[#0b0f1c]",
  unity: "from-[#102c4a] via-[#182040] to-[#100f25]",
  godot: "from-[#0e3b43] via-[#102b40] to-[#0b1120]",
};

const PROJECT_GLOWS: Record<RecruitingProject["tone"], string> = {
  unreal: "bg-violet-400/20",
  unity: "bg-blue-400/20",
  godot: "bg-cyan-300/20",
};

const AVATAR_COLORS = [
  "bg-violet-500",
  "bg-blue-500",
  "bg-fuchsia-600",
] as const;

export default function RecruitingProjectCard({
  project,
  index,
}: {
  project: RecruitingProject;
  index: number;
}) {
  return (
    <div
      className="recruiting-card-reveal"
      style={{ "--recruit-delay": `${index * 80}ms` } as CSSProperties}
    >
      <article className="recruiting-card group">
        <div
          className={`recruiting-cover relative h-[104px] overflow-hidden rounded-[17px] bg-gradient-to-br ${PROJECT_COVERS[project.tone]}`}
        >
          <span className="absolute inset-0 opacity-20 [background-image:linear-gradient(rgba(255,255,255,.08)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.08)_1px,transparent_1px)] [background-size:34px_34px]" />
          <span
            className={`absolute -right-10 -top-14 h-40 w-40 rounded-full blur-3xl ${PROJECT_GLOWS[project.tone]}`}
          />
          <span className="absolute bottom-4 left-5 h-10 w-10 rotate-12 rounded-xl border border-white/10 bg-white/[0.055] backdrop-blur-md" />
          <span className="absolute bottom-6 left-20 h-px w-24 bg-gradient-to-r from-white/35 to-transparent" />
          <Code2
            aria-hidden="true"
            size={21}
            className="absolute bottom-4 right-5 text-white/50"
          />
        </div>

        <div className="px-1 pb-0.5 pt-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h3 className="text-xl font-bold tracking-[-0.025em] text-[var(--kal-text)]">
                {project.name}
              </h3>
              <p className="mt-1.5 line-clamp-2 text-[13px] leading-5 text-[var(--kal-muted)]">
                {project.description}
              </p>
            </div>

            <span
              className={`recruiting-status shrink-0 whitespace-nowrap rounded-full border px-2.5 py-1.5 text-[9px] font-bold uppercase tracking-[0.1em] ${
                project.status === "Yeni"
                  ? "recruiting-status-new border-emerald-400/20 bg-emerald-400/[0.08] text-emerald-400"
                  : "border-violet-400/20 bg-violet-500/[0.08] text-violet-400"
              }`}
            >
              {project.status}
            </span>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <span className="recruiting-engine-tag inline-flex items-center gap-1.5 rounded-xl border border-violet-400/15 bg-violet-500/[0.065] px-2.5 py-1.5 text-[10px] font-semibold text-[var(--kal-text-soft)]">
              <Code2 aria-hidden="true" size={12} className="text-violet-400" />
              {project.engine}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--kal-border)] bg-[var(--kal-control)] px-2.5 py-1.5 text-[10px] font-medium text-[var(--kal-muted)]">
              <Layers3 aria-hidden="true" size={12} />
              {project.genre}
            </span>
          </div>

          <div className="mt-4 flex items-center border-b border-[var(--kal-border)] pb-4">
            {project.avatars.map((avatar, avatarIndex) => (
              <span
                key={avatar}
                className={`recruiting-avatar relative flex h-7 w-7 items-center justify-center rounded-full border-2 border-[var(--kal-surface-strong)] text-[8px] font-bold text-white ${
                  avatarIndex > 0 ? "-ml-2" : ""
                } ${AVATAR_COLORS[avatarIndex]}`}
                style={
                  {
                    zIndex: project.avatars.length - avatarIndex,
                    "--recruit-avatar-delay": `${260 + avatarIndex * 55}ms`,
                  } as CSSProperties
                }
              >
                {avatar}
              </span>
            ))}
            <span className="ml-2.5 inline-flex items-center gap-1.5 text-[11px] font-medium text-[var(--kal-text-soft)]">
              <Users aria-hidden="true" size={13} className="text-violet-400" />
              {project.teamSize} kişilik ekip
            </span>
          </div>

          <div className="mt-4">
            <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--kal-muted)]">
              Aranan Roller
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {project.roles.map((role) => (
                <span
                  key={role}
                  className="recruiting-role rounded-xl border border-[var(--kal-border)] bg-[var(--kal-control)] px-2.5 py-1.5 text-[10px] font-medium text-[var(--kal-text-soft)]"
                >
                  {role}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-2.5 max-[479px]:grid-cols-1">
            <button
              type="button"
              className="recruiting-apply group/apply inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-[15px] bg-violet-600 px-4 text-sm font-semibold text-white shadow-[0_10px_28px_rgba(124,58,237,0.18)] transition-[transform,background-color,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:bg-violet-500 hover:shadow-[0_14px_34px_rgba(124,58,237,0.28)] active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--kal-surface)]"
            >
              <UserPlus
                aria-hidden="true"
                size={16}
                className="transition-transform duration-200 ease-out group-hover/apply:translate-x-0.5"
              />
              Başvur
            </button>
            <a
              href={`/projeler/${project.slug}`}
              className="inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-[15px] border border-[var(--kal-border)] bg-[var(--kal-control)] px-3 text-sm font-semibold text-[var(--kal-text-soft)] transition-[transform,border-color,background-color,color] duration-200 ease-out hover:-translate-y-0.5 hover:border-violet-400/25 hover:bg-[var(--kal-control-hover)] hover:text-[var(--kal-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--kal-surface)]"
            >
              Projeyi Gör
              <ArrowUpRight aria-hidden="true" size={15} />
            </a>
          </div>
        </div>
      </article>
    </div>
  );
}
