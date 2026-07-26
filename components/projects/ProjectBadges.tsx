import { EyeOff, Globe2, Link2, type LucideIcon } from "lucide-react";
import {
  getProjectStatusLabel,
  getProjectVisibilityLabel,
  type ProjectStatusValue,
  type ProjectVisibilityValue,
} from "@/lib/projects/constants";

const STATUS_STYLES: Record<ProjectStatusValue, string> = {
  DRAFT: "border-zinc-400/15 bg-zinc-400/[0.08] text-zinc-300",
  RECRUITING:
    "border-emerald-400/20 bg-emerald-500/[0.09] text-emerald-300",
  IN_DEVELOPMENT:
    "border-violet-400/20 bg-violet-500/[0.1] text-violet-300",
  PAUSED: "border-amber-400/20 bg-amber-500/[0.09] text-amber-300",
  COMPLETED: "border-blue-400/20 bg-blue-500/[0.09] text-blue-300",
  CANCELLED: "border-rose-400/20 bg-rose-500/[0.08] text-rose-300",
};

const VISIBILITY_STYLES: Record<
  ProjectVisibilityValue,
  { className: string; icon: LucideIcon }
> = {
  PUBLIC: {
    className:
      "border-emerald-400/15 bg-emerald-500/[0.07] text-emerald-300",
    icon: Globe2,
  },
  UNLISTED: {
    className: "border-blue-400/15 bg-blue-500/[0.07] text-blue-300",
    icon: Link2,
  },
  PRIVATE: {
    className: "border-zinc-400/15 bg-zinc-500/[0.07] text-zinc-400",
    icon: EyeOff,
  },
};

export function ProjectStatusBadge({
  status,
}: {
  status: ProjectStatusValue;
}) {
  return (
    <span
      className={`inline-flex h-7 items-center rounded-full border px-2.5 text-[10px] font-bold tracking-[0.04em] ${STATUS_STYLES[status]}`}
    >
      {getProjectStatusLabel(status)}
    </span>
  );
}

export function ProjectVisibilityBadge({
  visibility,
}: {
  visibility: ProjectVisibilityValue;
}) {
  const config = VISIBILITY_STYLES[visibility];
  const Icon = config.icon;

  return (
    <span
      className={`inline-flex h-7 items-center gap-1.5 rounded-full border px-2.5 text-[10px] font-semibold ${config.className}`}
    >
      <Icon aria-hidden="true" size={12} />
      {getProjectVisibilityLabel(visibility)}
    </span>
  );
}
