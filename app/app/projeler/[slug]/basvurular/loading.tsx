import ApplicationSkeleton from "@/components/team/ApplicationSkeleton";

export default function ProjectApplicationsLoading() {
  return (
    <div aria-label="Gelen başvurular yükleniyor" aria-busy="true">
      <div className="h-36 animate-pulse rounded-[22px] bg-white/[0.03] motion-reduce:animate-none" />
      <div className="mt-5 h-20 animate-pulse rounded-[18px] bg-white/[0.025] motion-reduce:animate-none" />
      <div className="mt-5 space-y-4">
        {Array.from({ length: 3 }, (_, index) => (
          <ApplicationSkeleton key={index} />
        ))}
      </div>
    </div>
  );
}

