import Link from "next/link";
import {
  Inbox,
  Plus,
  RotateCcw,
  SearchX,
  UsersRound,
  type LucideIcon,
} from "lucide-react";

const ICONS = {
  search: SearchX,
  team: UsersRound,
  inbox: Inbox,
  add: Plus,
} satisfies Record<string, LucideIcon>;

export default function TeamEmptyState({
  title,
  description,
  icon = "team",
  action,
}: {
  title: string;
  description: string;
  icon?: keyof typeof ICONS;
  action?: {
    href: string;
    label: string;
    reset?: boolean;
  };
}) {
  const Icon = ICONS[icon];
  const ActionIcon = action?.reset ? RotateCcw : Plus;

  return (
    <section className="flex min-h-[260px] flex-col items-center justify-center rounded-[22px] border border-dashed border-white/[0.1] bg-white/[0.02] px-5 py-10 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-[18px] border border-violet-400/15 bg-violet-500/[0.08] text-violet-300">
        <Icon aria-hidden="true" size={24} />
      </span>
      <h3 className="mt-5 text-lg font-semibold text-zinc-100">{title}</h3>
      <p className="mt-2 max-w-md text-sm leading-6 text-zinc-500">
        {description}
      </p>
      {action ? (
        <Link
          href={action.href}
          className="mt-5 inline-flex h-10 items-center gap-2 rounded-[13px] border border-white/[0.09] bg-white/[0.04] px-4 text-xs font-semibold text-zinc-200 transition-colors duration-200 hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/65"
        >
          <ActionIcon aria-hidden="true" size={15} />
          {action.label}
        </Link>
      ) : null}
    </section>
  );
}

