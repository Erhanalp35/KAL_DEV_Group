import {
  BriefcaseBusiness,
  Gauge,
  MapPin,
  type LucideIcon,
} from "lucide-react";
import {
  getCommitmentTypeLabel,
  getExperienceLevelLabel,
  getProjectRoleTypeLabel,
  getWorkTypeLabel,
  type CommitmentTypeValue,
  type ExperienceLevelValue,
  type ProjectRoleTypeValue,
  type WorkTypeValue,
} from "@/lib/team/constants";

function Badge({
  icon: Icon,
  children,
  tone = "neutral",
}: {
  icon?: LucideIcon;
  children: React.ReactNode;
  tone?: "neutral" | "violet" | "emerald";
}) {
  const toneClassName = {
    neutral: "border-white/[0.075] bg-white/[0.035] text-zinc-400",
    violet:
      "border-violet-400/15 bg-violet-500/[0.08] text-violet-300",
    emerald:
      "border-emerald-400/15 bg-emerald-500/[0.07] text-emerald-300",
  }[tone];

  return (
    <span
      className={`inline-flex min-h-7 items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[10px] font-semibold ${toneClassName}`}
    >
      {Icon ? <Icon aria-hidden="true" size={12} /> : null}
      {children}
    </span>
  );
}

export function RoleTypeBadge({ value }: { value: ProjectRoleTypeValue }) {
  return (
    <Badge icon={BriefcaseBusiness} tone="violet">
      {getProjectRoleTypeLabel(value)}
    </Badge>
  );
}

export function ExperienceBadge({
  value,
}: {
  value: ExperienceLevelValue;
}) {
  return <Badge icon={Gauge}>{getExperienceLevelLabel(value)}</Badge>;
}

export function WorkTypeBadge({ value }: { value: WorkTypeValue }) {
  return <Badge icon={MapPin}>{getWorkTypeLabel(value)}</Badge>;
}

export function CommitmentBadge({
  value,
}: {
  value: CommitmentTypeValue;
}) {
  return <Badge>{getCommitmentTypeLabel(value)}</Badge>;
}

export function OpeningsBadge({
  openings,
  filledOpenings,
}: {
  openings: number;
  filledOpenings: number;
}) {
  const remaining = Math.max(0, openings - filledOpenings);

  return (
    <Badge tone={remaining > 0 ? "emerald" : "neutral"}>
      {remaining} açık kontenjan
    </Badge>
  );
}

