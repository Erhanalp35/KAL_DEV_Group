import {
  CheckCircle2,
  Clock3,
  RotateCcw,
  XCircle,
  type LucideIcon,
} from "lucide-react";
import {
  getApplicationStatusLabel,
  type ApplicationStatusValue,
} from "@/lib/team/constants";

const STATUS_STYLES: Record<
  ApplicationStatusValue,
  { className: string; icon: LucideIcon }
> = {
  PENDING: {
    className: "border-amber-400/15 bg-amber-500/[0.08] text-amber-300",
    icon: Clock3,
  },
  ACCEPTED: {
    className:
      "border-emerald-400/15 bg-emerald-500/[0.08] text-emerald-300",
    icon: CheckCircle2,
  },
  REJECTED: {
    className: "border-rose-400/15 bg-rose-500/[0.07] text-rose-300",
    icon: XCircle,
  },
  WITHDRAWN: {
    className: "border-zinc-400/15 bg-zinc-500/[0.07] text-zinc-400",
    icon: RotateCcw,
  },
};

export default function ApplicationStatusBadge({
  status,
}: {
  status: ApplicationStatusValue;
}) {
  const config = STATUS_STYLES[status];
  const Icon = config.icon;

  return (
    <span
      className={`inline-flex h-7 items-center gap-1.5 rounded-full border px-2.5 text-[10px] font-semibold ${config.className}`}
    >
      <Icon aria-hidden="true" size={12} />
      {getApplicationStatusLabel(status)}
    </span>
  );
}

