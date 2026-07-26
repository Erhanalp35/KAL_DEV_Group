import ApplicationSkeleton from "@/components/team/ApplicationSkeleton";

export default function MyApplicationsLoading() {
  return (
    <div aria-label="Başvurular yükleniyor" aria-busy="true">
      <div className="h-36 animate-pulse rounded-[22px] bg-white/[0.03] motion-reduce:animate-none" />
      <div className="mt-5 h-12 animate-pulse rounded-[16px] bg-white/[0.025] motion-reduce:animate-none" />
      <div className="mt-5 grid gap-4 xl:grid-cols-2">
        {Array.from({ length: 4 }, (_, index) => (
          <ApplicationSkeleton key={index} />
        ))}
      </div>
    </div>
  );
}

