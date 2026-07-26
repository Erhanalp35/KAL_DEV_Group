import ProjectCardSkeleton from "@/components/projects/ProjectCardSkeleton";

export default function ProjectsLoading() {
  return (
    <div aria-label="Projeler yükleniyor" aria-busy="true">
      <div className="h-24 animate-pulse rounded-[22px] bg-white/[0.03] motion-reduce:animate-none" />
      <div className="mt-7 h-12 w-56 animate-pulse rounded-[16px] bg-white/[0.035] motion-reduce:animate-none" />
      <div className="mt-5 h-20 animate-pulse rounded-[20px] bg-white/[0.025] motion-reduce:animate-none" />
      <div className="mt-5 grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
        {Array.from({ length: 6 }, (_, index) => (
          <ProjectCardSkeleton key={index} />
        ))}
      </div>
    </div>
  );
}
