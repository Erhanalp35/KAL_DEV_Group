import Link from "next/link";
import { Filter, RotateCcw, Search } from "lucide-react";
import {
  PROJECT_CATEGORY_OPTIONS,
  PROJECT_ENGINE_OPTIONS,
} from "@/lib/projects/constants";
import {
  COMMITMENT_TYPE_OPTIONS,
  EXPERIENCE_LEVEL_OPTIONS,
  PROJECT_ROLE_TYPE_OPTIONS,
  WORK_TYPE_OPTIONS,
  type CommitmentTypeValue,
  type ExperienceLevelValue,
  type ProjectRoleTypeValue,
  type WorkTypeValue,
} from "@/lib/team/constants";

export type TeamRoleFilterValues = {
  search: string;
  roleType: ProjectRoleTypeValue | "";
  experienceLevel: ExperienceLevelValue | "";
  workType: WorkTypeValue | "";
  commitment: CommitmentTypeValue | "";
  engine: string;
  category: string;
};

export default function TeamRoleFilters({
  values,
}: {
  values: TeamRoleFilterValues;
}) {
  const hasFilters = Object.values(values).some(Boolean);
  const selectClassName =
    "h-11 min-w-0 rounded-[13px] border border-white/[0.075] bg-[#101118] px-3 text-xs text-zinc-300 outline-none transition-colors duration-200 hover:border-white/[0.13] focus:border-violet-400/40 focus:ring-4 focus:ring-violet-500/[0.07]";

  return (
    <form
      action="/app/ekip-bul"
      method="get"
      className="mt-5 rounded-[20px] border border-white/[0.07] bg-white/[0.025] p-3.5 backdrop-blur-xl"
    >
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-[minmax(240px,1.3fr)_repeat(3,minmax(130px,.7fr))_auto]">
        <label className="relative block md:col-span-2 xl:col-span-1">
          <span className="sr-only">Ekip ilanlarında ara</span>
          <Search
            aria-hidden="true"
            size={17}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500"
          />
          <input
            type="search"
            name="arama"
            defaultValue={values.search}
            placeholder="Rol, açıklama veya proje ara"
            className="h-11 w-full rounded-[13px] border border-white/[0.075] bg-[#101118] pl-10 pr-3 text-sm text-zinc-100 outline-none transition-colors duration-200 placeholder:text-zinc-600 hover:border-white/[0.13] focus:border-violet-400/40 focus:ring-4 focus:ring-violet-500/[0.07]"
          />
        </label>

        <FilterSelect
          name="rol"
          label="Rol türü"
          value={values.roleType}
          placeholder="Tüm roller"
          options={PROJECT_ROLE_TYPE_OPTIONS}
          className={selectClassName}
        />
        <FilterSelect
          name="deneyim"
          label="Deneyim seviyesi"
          value={values.experienceLevel}
          placeholder="Tüm seviyeler"
          options={EXPERIENCE_LEVEL_OPTIONS}
          className={selectClassName}
        />
        <FilterSelect
          name="calisma"
          label="Çalışma şekli"
          value={values.workType}
          placeholder="Tüm çalışma şekilleri"
          options={WORK_TYPE_OPTIONS}
          className={selectClassName}
        />

        <button
          type="submit"
          className="inline-flex h-11 items-center justify-center gap-2 rounded-[13px] border border-violet-400/20 bg-violet-500/[0.11] px-4 text-xs font-semibold text-violet-200 transition-colors duration-200 hover:bg-violet-500/[0.17] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/65"
        >
          <Filter aria-hidden="true" size={15} />
          Filtrele
        </button>
      </div>

      <details className="mt-3 rounded-[14px] border border-white/[0.055] bg-white/[0.018]">
        <summary className="cursor-pointer list-none px-3.5 py-3 text-xs font-medium text-zinc-500 transition-colors hover:text-zinc-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-violet-500/65 [&::-webkit-details-marker]:hidden">
          Daha fazla filtre
        </summary>
        <div className="grid gap-3 border-t border-white/[0.055] p-3 md:grid-cols-3">
          <FilterSelect
            name="katilim"
            label="Katılım türü"
            value={values.commitment}
            placeholder="Tüm katılım türleri"
            options={COMMITMENT_TYPE_OPTIONS}
            className={selectClassName}
          />
          <FilterSelect
            name="motor"
            label="Oyun motoru"
            value={values.engine}
            placeholder="Tüm motorlar"
            options={PROJECT_ENGINE_OPTIONS.map((value) => ({
              value,
              label: value,
            }))}
            className={selectClassName}
          />
          <FilterSelect
            name="kategori"
            label="Proje kategorisi"
            value={values.category}
            placeholder="Tüm kategoriler"
            options={PROJECT_CATEGORY_OPTIONS.map((value) => ({
              value,
              label: value,
            }))}
            className={selectClassName}
          />
        </div>
      </details>

      {hasFilters ? (
        <div className="mt-3 flex justify-end">
          <Link
            href="/app/ekip-bul"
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

function FilterSelect({
  name,
  label,
  value,
  placeholder,
  options,
  className,
}: {
  name: string;
  label: string;
  value: string;
  placeholder: string;
  options: ReadonlyArray<{ value: string; label: string }>;
  className: string;
}) {
  return (
    <label>
      <span className="sr-only">{label}</span>
      <select
        name={name}
        defaultValue={value}
        className={`${className} w-full`}
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}

