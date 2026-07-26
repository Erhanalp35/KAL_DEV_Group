import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { requireCurrentUser } from "@/lib/auth/current-user";
import ApplicantCard from "@/components/team/ApplicantCard";
import TeamEmptyState from "@/components/team/TeamEmptyState";
import TeamNotice from "@/components/team/TeamNotice";
import TeamPageHeader from "@/components/team/TeamPageHeader";
import TeamPagination from "@/components/team/TeamPagination";
import {
  APPLICATION_STATUS_OPTIONS,
  APPLICATION_STATUS_VALUES,
  type ApplicationStatusValue,
} from "@/lib/team/constants";
import { getProjectApplicationsPage } from "@/lib/team/queries";

export const metadata: Metadata = {
  title: "Gelen Başvurular",
};

function getFirstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function ProjectApplicationsPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireCurrentUser();

  const { slug } = await params;
  const resolvedSearchParams = await searchParams;
  const rawStatus = getFirstValue(resolvedSearchParams.durum);
  const status =
    rawStatus &&
    APPLICATION_STATUS_VALUES.includes(rawStatus as ApplicationStatusValue)
      ? (rawStatus as ApplicationStatusValue)
      : undefined;
  const roleId = (getFirstValue(resolvedSearchParams.rol) ?? "")
    .trim()
    .slice(0, 64);
  const requestedPage = Number.parseInt(
    getFirstValue(resolvedSearchParams.sayfa) ?? "1",
    10,
  );
  const page =
    Number.isSafeInteger(requestedPage) && requestedPage > 0
      ? requestedPage
      : 1;
  const result = await getProjectApplicationsPage({
    slug,
    viewerId: user.id,
    status,
    roleId: roleId || undefined,
    page,
  });

  if (!result) {
    notFound();
  }

  const preservedParams: Record<string, string> = {
    ...(status ? { durum: status } : {}),
    ...(roleId ? { rol: roleId } : {}),
  };

  if (result.total > 0 && page > result.totalPages) {
    const correctedParams = new URLSearchParams(preservedParams);
    correctedParams.set("sayfa", String(result.totalPages));
    redirect(
      `/app/projeler/${result.project.slug}/basvurular?${correctedParams.toString()}`,
    );
  }

  return (
    <div>
      <TeamNotice
        code={getFirstValue(resolvedSearchParams.bildirim)}
      />
      <TeamPageHeader
        eyebrow="Aday Yönetimi"
        title="Gelen Başvurular"
        description={`${result.project.title} projesine gönderilen ekip başvurularını incele ve yönet.`}
        backHref={`/app/projeler/${result.project.slug}/ekip`}
      />

      <form
        action={`/app/projeler/${result.project.slug}/basvurular`}
        method="get"
        className="mt-5 grid gap-3 rounded-[18px] border border-white/[0.07] bg-white/[0.025] p-3.5 sm:grid-cols-[1fr_1fr_auto]"
      >
        <label>
          <span className="sr-only">Başvuru durumu</span>
          <select
            name="durum"
            defaultValue={status ?? ""}
            className="h-11 w-full rounded-[13px] border border-white/[0.075] bg-[#101118] px-3 text-xs text-zinc-300 outline-none transition-colors hover:border-white/[0.13] focus:border-violet-400/40 focus:ring-4 focus:ring-violet-500/[0.07]"
          >
            <option value="">Tüm durumlar</option>
            {APPLICATION_STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <label>
          <span className="sr-only">Ekip rolü</span>
          <select
            name="rol"
            defaultValue={roleId}
            className="h-11 w-full rounded-[13px] border border-white/[0.075] bg-[#101118] px-3 text-xs text-zinc-300 outline-none transition-colors hover:border-white/[0.13] focus:border-violet-400/40 focus:ring-4 focus:ring-violet-500/[0.07]"
          >
            <option value="">Tüm roller</option>
            {result.roles.map((role) => (
              <option key={role.id} value={role.id}>
                {role.title}
              </option>
            ))}
          </select>
        </label>

        <button
          type="submit"
          className="h-11 rounded-[13px] border border-violet-400/20 bg-violet-500/[0.11] px-4 text-xs font-semibold text-violet-200 transition-colors hover:bg-violet-500/[0.17] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/65"
        >
          Filtrele
        </button>
      </form>

      {result.applications.length > 0 ? (
        <>
          <div className="mt-5 space-y-4">
            {result.applications.map((application) => (
              <ApplicantCard
                key={application.id}
                application={application}
                projectSlug={result.project.slug}
              />
            ))}
          </div>
          <TeamPagination
            basePath={`/app/projeler/${result.project.slug}/basvurular`}
            page={page}
            totalPages={result.totalPages}
            searchParams={preservedParams}
          />
        </>
      ) : (
        <div className="mt-5">
          <TeamEmptyState
            title="Projeye uygun başvuru gelmemiş"
            description={
              status || roleId
                ? "Seçtiğin filtrelerde başvuru bulunmuyor. Filtreleri değiştirerek tekrar deneyebilirsin."
                : "Adaylar açık rollerine başvurduğunda başvurular burada görünecek."
            }
            icon="inbox"
            action={
              status || roleId
                ? {
                    href: `/app/projeler/${result.project.slug}/basvurular`,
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
