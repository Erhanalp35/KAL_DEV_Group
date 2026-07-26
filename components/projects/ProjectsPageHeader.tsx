import Link from "next/link";
import { Plus } from "lucide-react";

export default function ProjectsPageHeader() {
  return (
    <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-violet-400">
          Üretim Alanı
        </p>
        <h2 className="mt-2 text-3xl font-bold tracking-[-0.04em] text-zinc-50 sm:text-4xl">
          Projeler
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-zinc-400">
          Projelerini yönet, yeni fikirlerini yayınla ve topluluğun üretimlerini
          keşfet.
        </p>
      </div>

      <Link
        href="/app/projeler/yeni"
        className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-[14px] bg-violet-600 px-4 text-sm font-semibold text-white shadow-[0_10px_28px_rgba(124,58,237,0.22)] transition-[transform,background-color,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:bg-violet-500 hover:shadow-[0_14px_34px_rgba(124,58,237,0.3)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400/70 sm:w-auto motion-reduce:transform-none"
      >
        <Plus aria-hidden="true" size={17} />
        Yeni Proje Oluştur
      </Link>
    </header>
  );
}
