import Link from "next/link";
import { FolderSearch, Plus, RotateCcw } from "lucide-react";

export default function ProjectEmptyState({
  mode,
  hasFilters,
}: {
  mode: "mine" | "discover";
  hasFilters: boolean;
}) {
  const title = hasFilters
    ? "Aramana uygun proje bulunamadı"
    : mode === "mine"
      ? "Henüz bir projen yok"
      : "Keşfedilecek proje bulunmuyor";
  const description = hasFilters
    ? "Arama ölçütlerini değiştirerek veya filtreleri temizleyerek tekrar dene."
    : mode === "mine"
      ? "İlk fikrini projeye dönüştür ve geliştirme yolculuğunu başlat."
      : "Herkese açık projeler yayınlandığında burada görünecek.";

  return (
    <section className="mt-5 flex min-h-[300px] flex-col items-center justify-center rounded-[22px] border border-dashed border-white/[0.1] bg-white/[0.02] px-5 py-12 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-[18px] border border-violet-400/15 bg-violet-500/[0.08] text-violet-300">
        <FolderSearch aria-hidden="true" size={24} />
      </span>
      <h3 className="mt-5 text-lg font-semibold text-zinc-100">{title}</h3>
      <p className="mt-2 max-w-md text-sm leading-6 text-zinc-500">
        {description}
      </p>
      {hasFilters ? (
        <Link
          href={`/app/projeler?sekme=${
            mode === "mine" ? "projelerim" : "kesfet"
          }`}
          className="mt-5 inline-flex h-10 items-center gap-2 rounded-[13px] border border-white/[0.09] bg-white/[0.04] px-4 text-xs font-semibold text-zinc-200 transition-colors duration-200 hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/65"
        >
          <RotateCcw aria-hidden="true" size={15} />
          Filtreleri Temizle
        </Link>
      ) : mode === "mine" ? (
        <Link
          href="/app/projeler/yeni"
          className="mt-5 inline-flex h-10 items-center gap-2 rounded-[13px] bg-violet-600 px-4 text-xs font-semibold text-white transition-colors duration-200 hover:bg-violet-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400/70"
        >
          <Plus aria-hidden="true" size={15} />
          İlk Projeni Oluştur
        </Link>
      ) : null}
    </section>
  );
}
