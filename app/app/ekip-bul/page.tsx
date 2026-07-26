import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { FileCheck2 } from "lucide-react";
import { requireCurrentUser } from "@/lib/auth/current-user";
import TeamEmptyState from "@/components/team/TeamEmptyState";
import TeamPageHeader from "@/components/team/TeamPageHeader";
import TeamPagination from "@/components/team/TeamPagination";
import TeamRoleCard from "@/components/team/TeamRoleCard";
import TeamRoleFilters, {
  type TeamRoleFilterValues,
} from "@/components/team/TeamRoleFilters";
import {
  PROJECT_CATEGORY_OPTIONS,
  PROJECT_ENGINE_OPTIONS,
} from "@/lib/projects/constants";
import {
  COMMITMENT_TYPE_VALUES,
  EXPERIENCE_LEVEL_VALUES,
  PROJECT_ROLE_TYPE_VALUES,
  WORK_TYPE_VALUES,
  type CommitmentTypeValue,
  type ExperienceLevelValue,
  type ProjectRoleTypeValue,
  type WorkTypeValue,
} from "@/lib/team/constants";
import { getTeamRolesPage } from "@/lib/team/queries";

export const metadata: Metadata = {
  title: "Ekip Bul",
  description: "KAL DEV projelerindeki açık ekip rollerini keşfet.",
};

type TeamRolesSearchParams = Promise<
  Record<string, string | string[] | undefined>
>;

function getFirstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function getAllowedValue<T extends string>(
  value: string | undefined,
  allowedValues: readonly T[],
) {
  return value && allowedValues.includes(value as T) ? (value as T) : "";
}

export default async function FindTeamPage({
  searchParams,
}: {
  searchParams: TeamRolesSearchParams;
}) {
  const user = await requireCurrentUser();

  const params = await searchParams;
  const search = (getFirstValue(params.arama) ?? "").trim().slice(0, 100);
  const roleType = getAllowedValue(
    getFirstValue(params.rol),
    PROJECT_ROLE_TYPE_VALUES,
  ) as ProjectRoleTypeValue | "";
  const experienceLevel = getAllowedValue(
    getFirstValue(params.deneyim),
    EXPERIENCE_LEVEL_VALUES,
  ) as ExperienceLevelValue | "";
  const workType = getAllowedValue(
    getFirstValue(params.calisma),
    WORK_TYPE_VALUES,
  ) as WorkTypeValue | "";
  const commitment = getAllowedValue(
    getFirstValue(params.katilim),
    COMMITMENT_TYPE_VALUES,
  ) as CommitmentTypeValue | "";
  const engine = getAllowedValue(
    getFirstValue(params.motor),
    PROJECT_ENGINE_OPTIONS,
  );
  const category = getAllowedValue(
    getFirstValue(params.kategori),
    PROJECT_CATEGORY_OPTIONS,
  );
  const requestedPage = Number.parseInt(getFirstValue(params.sayfa) ?? "1", 10);
  const page =
    Number.isSafeInteger(requestedPage) && requestedPage > 0
      ? requestedPage
      : 1;
  const filterValues: TeamRoleFilterValues = {
    search,
    roleType,
    experienceLevel,
    workType,
    commitment,
    engine,
    category,
  };
  const hasFilters = Object.values(filterValues).some(Boolean);
  const result = await getTeamRolesPage({
    viewerId: user.id,
    filters: {
      search: search || undefined,
      roleType: roleType || undefined,
      experienceLevel: experienceLevel || undefined,
      workType: workType || undefined,
      commitment: commitment || undefined,
      engine: engine || undefined,
      category: category || undefined,
    },
    page,
  });
  const preservedParams: Record<string, string> = {
    ...(search ? { arama: search } : {}),
    ...(roleType ? { rol: roleType } : {}),
    ...(experienceLevel ? { deneyim: experienceLevel } : {}),
    ...(workType ? { calisma: workType } : {}),
    ...(commitment ? { katilim: commitment } : {}),
    ...(engine ? { motor: engine } : {}),
    ...(category ? { kategori: category } : {}),
  };

  if (result.total > 0 && page > result.totalPages) {
    const correctedParams = new URLSearchParams(preservedParams);
    correctedParams.set("sayfa", String(result.totalPages));
    redirect(`/app/ekip-bul?${correctedParams.toString()}`);
  }

  return (
    <div>
      <TeamPageHeader
        eyebrow="Takımını Kur"
        title="Ekip Bul"
        description="Herkese açık projelerdeki rolleri keşfet, yeteneklerine uygun ekiplere başvur ve birlikte üretmeye başla."
        action={{
          href: "/app/basvurularim",
          label: "Başvurularım",
          icon: FileCheck2,
        }}
      />
      <TeamRoleFilters values={filterValues} />

      {result.roles.length > 0 ? (
        <>
          <div className="mt-5 grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
            {result.roles.map((role) => (
              <TeamRoleCard
                key={role.id}
                role={role}
                viewerId={user.id}
              />
            ))}
          </div>
          <TeamPagination
            basePath="/app/ekip-bul"
            page={page}
            totalPages={result.totalPages}
            searchParams={preservedParams}
          />
        </>
      ) : (
        <div className="mt-5">
          <TeamEmptyState
            title={
              hasFilters
                ? "Aramana uygun ekip ilanı bulunamadı"
                : "Şu anda açık ekip ilanı yok"
            }
            description={
              hasFilters
                ? "Arama ölçütlerini değiştirerek veya filtreleri temizleyerek tekrar dene."
                : "Herkese açık projeler yeni roller yayınladığında ilanlar burada görünecek."
            }
            icon={hasFilters ? "search" : "team"}
            action={
              hasFilters
                ? {
                    href: "/app/ekip-bul",
                    label: "Filtreleri Temizle",
                    reset: true,
                  }
                : undefined
            }
          />
        </div>
      )}
    </div>
  );
}
