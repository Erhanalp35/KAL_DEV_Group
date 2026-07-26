import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";

function createPageHref(
  basePath: string,
  searchParams: Record<string, string>,
  page: number,
) {
  const params = new URLSearchParams(searchParams);
  params.set("sayfa", String(page));

  return `${basePath}?${params.toString()}`;
}

export default function TeamPagination({
  basePath,
  page,
  totalPages,
  searchParams,
}: {
  basePath: string;
  page: number;
  totalPages: number;
  searchParams: Record<string, string>;
}) {
  if (totalPages <= 1) {
    return null;
  }

  return (
    <nav
      aria-label="Sayfa seçimi"
      className="mt-6 flex items-center justify-between gap-4"
    >
      {page > 1 ? (
        <Link
          href={createPageHref(basePath, searchParams, page - 1)}
          className="inline-flex h-10 items-center gap-2 rounded-[13px] border border-white/[0.08] bg-white/[0.035] px-3.5 text-xs font-medium text-zinc-300 transition-colors duration-200 hover:bg-white/[0.07] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/65"
        >
          <ArrowLeft aria-hidden="true" size={15} />
          Önceki
        </Link>
      ) : (
        <span />
      )}

      <span className="text-xs text-zinc-500">
        {page}. sayfa / {totalPages}
      </span>

      {page < totalPages ? (
        <Link
          href={createPageHref(basePath, searchParams, page + 1)}
          className="inline-flex h-10 items-center gap-2 rounded-[13px] border border-white/[0.08] bg-white/[0.035] px-3.5 text-xs font-medium text-zinc-300 transition-colors duration-200 hover:bg-white/[0.07] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/65"
        >
          Sonraki
          <ArrowRight aria-hidden="true" size={15} />
        </Link>
      ) : (
        <span />
      )}
    </nav>
  );
}

