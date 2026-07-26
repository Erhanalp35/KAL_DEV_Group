import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function ProjectEditorHeader({
  eyebrow,
  title,
  description,
  backHref,
}: {
  eyebrow: string;
  title: string;
  description: string;
  backHref: string;
}) {
  return (
    <header className="mb-6">
      <Link
        href={backHref}
        className="inline-flex items-center gap-2 rounded-lg text-xs font-medium text-zinc-500 transition-colors duration-200 hover:text-zinc-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/65"
      >
        <ArrowLeft aria-hidden="true" size={15} />
        Geri dön
      </Link>
      <p className="mt-6 text-[10px] font-bold uppercase tracking-[0.14em] text-violet-400">
        {eyebrow}
      </p>
      <h2 className="mt-2 text-3xl font-bold tracking-[-0.04em] text-zinc-50 sm:text-4xl">
        {title}
      </h2>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-zinc-500">
        {description}
      </p>
    </header>
  );
}
