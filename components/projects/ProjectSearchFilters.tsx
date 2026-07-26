import Link from "next/link";
import { Filter, RotateCcw, Search } from "lucide-react";
import {
  PROJECT_CATEGORY_OPTIONS,
  PROJECT_ENGINE_OPTIONS,
  PROJECT_PLATFORM_OPTIONS,
  PROJECT_STATUS_OPTIONS,
  type ProjectStatusValue,
} from "@/lib/projects/constants";

export type ProjectFilterValues = {
  search: string;
  engine: string;
  category: string;
  status: ProjectStatusValue | "";
  platform: string;
};

export default function ProjectSearchFilters({
  activeTab,
  values,
}: {
  activeTab: "mine" | "discover";
  values: ProjectFilterValues;
}) {
  const tabValue = activeTab === "mine" ? "projelerim" : "kesfet";
  const clearHref = `/app/projeler?sekme=${tabValue}`;
  const hasFilters = Object.values(values).some(Boolean);
  const selectClassName =
    "h-11 min-w-0 rounded-[13px] border border-white/[0.075] bg-[#101118] px-3 text-xs text-zinc-300 outline-none transition-colors duration-200 hover:border-white/[0.13] focus:border-violet-400/40 focus:ring-4 focus:ring-violet-500/[0.07]";

  return (
    <form
      action="/app/projeler"
      method="get"
      className="mt-5 rounded-[20px] border border-white/[0.07] bg-white/[0.025] p-3.5 backdrop-blur-xl"
    >
      <input type="hidden" name="sekme" value={tabValue} />

      <div className="grid gap-3 xl:grid-cols-[minmax(240px,1.4fr)_repeat(4,minmax(130px,.75fr))_auto]">
        <label className="relative block">
          <span className="sr-only">Projelerde ara</span>
          <Search
            aria-hidden="true"
            size={17}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500"
          />
          <input
            type="search"
            name="arama"
            defaultValue={values.search}
            placeholder="Proje adı, motor veya kategori ara"
            className="h-11 w-full rounded-[13px] border border-white/[0.075] bg-[#101118] pl-10 pr-3 text-sm text-zinc-100 outline-none transition-colors duration-200 placeholder:text-zinc-600 hover:border-white/[0.13] focus:border-violet-400/40 focus:ring-4 focus:ring-violet-500/[0.07]"
          />
        </label>

        <label>
          <span className="sr-only">Proje durumu</span>
          <select
            name="durum"
            defaultValue={values.status}
            className={`${selectClassName} w-full`}
          >
            <option value="">Tüm durumlar</option>
            {PROJECT_STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <label>
          <span className="sr-only">Oyun motoru</span>
          <select
            name="motor"
            defaultValue={values.engine}
            className={`${selectClassName} w-full`}
          >
            <option value="">Tüm motorlar</option>
            {PROJECT_ENGINE_OPTIONS.map((engine) => (
              <option key={engine} value={engine}>
                {engine}
              </option>
            ))}
          </select>
        </label>

        <label>
          <span className="sr-only">Proje kategorisi</span>
          <select
            name="kategori"
            defaultValue={values.category}
            className={`${selectClassName} w-full`}
          >
            <option value="">Tüm kategoriler</option>
            {PROJECT_CATEGORY_OPTIONS.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </label>

        <label>
          <span className="sr-only">Hedef platform</span>
          <select
            name="platform"
            defaultValue={values.platform}
            className={`${selectClassName} w-full`}
          >
            <option value="">Tüm platformlar</option>
            {PROJECT_PLATFORM_OPTIONS.map((platform) => (
              <option key={platform} value={platform}>
                {platform}
              </option>
            ))}
          </select>
        </label>

        <button
          type="submit"
          className="inline-flex h-11 items-center justify-center gap-2 rounded-[13px] border border-violet-400/20 bg-violet-500/[0.11] px-4 text-xs font-semibold text-violet-200 transition-colors duration-200 hover:bg-violet-500/[0.17] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/65"
        >
          <Filter aria-hidden="true" size={15} />
          Filtrele
        </button>
      </div>

      {hasFilters ? (
        <div className="mt-3 flex justify-end">
          <Link
            href={clearHref}
            className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-[11px] font-medium text-zinc-500 transition-colors duration-200 hover:text-zinc-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/65"
          >
            <RotateCcw aria-hidden="true" size={13} />
            Filtreleri Temizle
          </Link>
        </div>
      ) : null}
    </form>
  );
}
