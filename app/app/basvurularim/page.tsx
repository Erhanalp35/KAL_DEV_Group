import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { requireCurrentUser } from "@/lib/auth/current-user";
import ApplicationCard from "@/components/team/ApplicationCard";
import TeamEmptyState from "@/components/team/TeamEmptyState";
import TeamNotice from "@/components/team/TeamNotice";
import TeamPageHeader from "@/components/team/TeamPageHeader";
import TeamPagination from "@/components/team/TeamPagination";
import {
  APPLICATION_STATUS_OPTIONS,
  APPLICATION_STATUS_VALUES,
  type ApplicationStatusValue,
} from "@/lib/team/constants";
import { getMyApplicationsPage } from "@/lib/team/queries";

export const metadata: Metadata = {
  title: "Başvurularım",
  description: "KAL DEV ekip başvurularını takip et.",
};

function getFirstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function MyApplicationsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireCurrentUser();

  const params = await searchParams;
  const rawStatus = getFirstValue(params.durum);
  const status =
    rawStatus &&
    APPLICATION_STATUS_VALUES.includes(rawStatus as ApplicationStatusValue)
      ? (rawStatus as ApplicationStatusValue)
      : undefined;
  const requestedPage = Number.parseInt(getFirstValue(params.sayfa) ?? "1", 10);
  const page =
    Number.isSafeInteger(requestedPage) && requestedPage > 0
      ? requestedPage
      : 1;
  const result = await getMyApplicationsPage({
    applicantId: user.id,
    status,
    page,
  });
  const preservedParams: Record<string, string> = status
    ? { durum: status }
    : {};

  if (result.total > 0 && page > result.totalPages) {
    const correctedParams = new URLSearchParams(preservedParams);
    correctedParams.set("sayfa", String(result.totalPages));
    redirect(`/app/basvurularim?${correctedParams.toString()}`);
  }

  return (
    <div>
      <TeamNotice code={getFirstValue(params.bildirim)} />
      <TeamPageHeader
        eyebrow="Başvuru Takibi"
        title="Başvurularım"
        description="Gönderdiğin ekip başvurularını ve güncel değerlendirme durumlarını tek yerden izle."
        backHref="/app/ekip-bul"
      />

      <nav
        aria-label="Başvuru durumu filtreleri"
        className="mt-5 flex gap-1 overflow-x-auto rounded-[16px] border border-white/[0.07] bg-white/[0.025] p-1"
      >
        <StatusTab
          href="/app/basvurularim"
          label="Tümü"
          active={!status}
        />
        {APPLICATION_STATUS_OPTIONS.map((option) => (
          <StatusTab
            key={option.value}
            href={`/app/basvurularim?durum=${option.value}`}
            label={option.label}
            active={status === option.value}
          />
        ))}
      </nav>

      {result.applications.length > 0 ? (
        <>
          <div className="mt-5 grid gap-4 xl:grid-cols-2">
            {result.applications.map((application) => (
              <ApplicationCard
                key={application.id}
                application={application}
              />
            ))}
          </div>
          <TeamPagination
            basePath="/app/basvurularim"
            page={page}
            totalPages={result.totalPages}
            searchParams={preservedParams}
          />
        </>
      ) : (
        <div className="mt-5">
          <TeamEmptyState
            title={
              status
                ? "Bu durumda başvurun bulunmuyor"
                : "Henüz bir ekip başvurun yok"
            }
            description={
              status
                ? "Başka bir durum filtresi seçebilir veya tüm başvurularını görüntüleyebilirsin."
                : "Yeteneklerine uygun açık rolleri keşfederek ilk başvurunu gönderebilirsin."
            }
            icon="inbox"
            action={{
              href: status ? "/app/basvurularim" : "/app/ekip-bul",
              label: status ? "Tüm Başvuruları Gör" : "Açık Rolleri Keşfet",
              reset: Boolean(status),
            }}
          />
        </div>
      )}
    </div>
  );
}

function StatusTab({
  href,
  label,
  active,
}: {
  href: string;
  label: string;
  active: boolean;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`inline-flex h-10 shrink-0 items-center rounded-[12px] px-3.5 text-xs font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/65 ${
        active
          ? "bg-violet-500/[0.13] text-white"
          : "text-zinc-500 hover:bg-white/[0.04] hover:text-zinc-200"
      }`}
    >
      {label}
    </Link>
  );
}
