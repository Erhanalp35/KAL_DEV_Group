import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import ProjectCard from "@/components/projects/ProjectCard";
import ProjectEmptyState from "@/components/projects/ProjectEmptyState";
import ProjectNotice from "@/components/projects/ProjectNotice";
import ProjectPagination from "@/components/projects/ProjectPagination";
import ProjectSearchFilters, {
  type ProjectFilterValues,
} from "@/components/projects/ProjectSearchFilters";
import ProjectsPageHeader from "@/components/projects/ProjectsPageHeader";
import ProjectTabs from "@/components/projects/ProjectTabs";
import {
  PROJECT_CATEGORY_OPTIONS,
  PROJECT_ENGINE_OPTIONS,
  PROJECT_PLATFORM_OPTIONS,
  PROJECT_STATUS_VALUES,
  type ProjectStatusValue,
} from "@/lib/projects/constants";
import { getProjectsPage } from "@/lib/projects/queries";

export const metadata: Metadata = {
  title: "Projeler",
  description: "KAL DEV projelerini yönet ve topluluk projelerini keşfet.",
};

type ProjectsSearchParams = Promise<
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

export default async function ProjectsPage({
  searchParams,
}: {
  searchParams: ProjectsSearchParams;
}) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/giris");
  }

  const params = await searchParams;
  const activeTab =
    getFirstValue(params.sekme) === "kesfet" ? "discover" : "mine";
  const search = (getFirstValue(params.arama) ?? "").trim().slice(0, 100);
  const engine = getAllowedValue(
    getFirstValue(params.motor),
    PROJECT_ENGINE_OPTIONS,
  );
  const category = getAllowedValue(
    getFirstValue(params.kategori),
    PROJECT_CATEGORY_OPTIONS,
  );
  const status = getAllowedValue(
    getFirstValue(params.durum),
    PROJECT_STATUS_VALUES,
  ) as ProjectStatusValue | "";
  const platform = getAllowedValue(
    getFirstValue(params.platform),
    PROJECT_PLATFORM_OPTIONS,
  );
  const requestedPage = Number.parseInt(getFirstValue(params.sayfa) ?? "1", 10);
  const page =
    Number.isSafeInteger(requestedPage) && requestedPage > 0
      ? requestedPage
      : 1;
  const filterValues: ProjectFilterValues = {
    search,
    engine,
    category,
    status,
    platform,
  };
  const hasFilters = Object.values(filterValues).some(Boolean);
  const result = await getProjectsPage({
    ownerId: session.user.id,
    mode: activeTab,
    filters: {
      search: search || undefined,
      engine: engine || undefined,
      category: category || undefined,
      status: status || undefined,
      platform: platform || undefined,
    },
    page,
  });
  const tabValue = activeTab === "mine" ? "projelerim" : "kesfet";
  const preservedParams: Record<string, string> = {
    sekme: tabValue,
    ...(search ? { arama: search } : {}),
    ...(engine ? { motor: engine } : {}),
    ...(category ? { kategori: category } : {}),
    ...(status ? { durum: status } : {}),
    ...(platform ? { platform } : {}),
  };

  if (result.total > 0 && page > result.totalPages) {
    const correctedParams = new URLSearchParams(preservedParams);
    correctedParams.set("sayfa", String(result.totalPages));
    redirect(`/app/projeler?${correctedParams.toString()}`);
  }

  return (
    <div>
      <ProjectNotice code={getFirstValue(params.bildirim)} />
      <ProjectsPageHeader />
      <ProjectTabs activeTab={activeTab} />
      <ProjectSearchFilters
        activeTab={activeTab}
        values={filterValues}
      />

      {result.projects.length > 0 ? (
        <>
          <div className="mt-5 grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
            {result.projects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                mode={activeTab}
              />
            ))}
          </div>
          <ProjectPagination
            page={page}
            totalPages={result.totalPages}
            searchParams={preservedParams}
          />
        </>
      ) : (
        <ProjectEmptyState mode={activeTab} hasFilters={hasFilters} />
      )}
    </div>
  );
}
