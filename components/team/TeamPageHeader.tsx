import Link from "next/link";
import { ArrowLeft, Plus, type LucideIcon } from "lucide-react";

export default function TeamPageHeader({
  eyebrow,
  title,
  description,
  backHref,
  action,
}: {
  eyebrow: string;
  title: string;
  description: string;
  backHref?: string;
  action?: {
    href: string;
    label: string;
    icon?: LucideIcon;
  };
}) {
  const ActionIcon = action?.icon ?? Plus;

  return (
    <header className="rounded-[22px] border border-white/[0.07] bg-white/[0.03] px-5 py-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.025)] backdrop-blur-xl sm:px-7 sm:py-7">
      {backHref ? (
        <Link
          href={backHref}
          className="mb-4 inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 transition-colors duration-200 hover:text-zinc-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/65"
        >
          <ArrowLeft aria-hidden="true" size={14} />
          Geri Dön
        </Link>
      ) : null}

      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-3xl">
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-violet-400">
            {eyebrow}
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-[-0.035em] text-zinc-50 sm:text-3xl">
            {title}
          </h2>
          <p className="mt-2 text-sm leading-6 text-zinc-500">
            {description}
          </p>
        </div>

        {action ? (
          <Link
            href={action.href}
            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-[14px] bg-violet-600 px-4 text-sm font-semibold text-white shadow-[0_10px_28px_rgba(124,58,237,0.2)] transition-[transform,background-color,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:bg-violet-500 hover:shadow-[0_14px_34px_rgba(124,58,237,0.28)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400/70 motion-reduce:transform-none"
          >
            <ActionIcon aria-hidden="true" size={16} />
            {action.label}
          </Link>
        ) : null}
      </div>
    </header>
  );
}

