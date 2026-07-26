import TeamRoleSkeleton from "@/components/team/TeamRoleSkeleton";

export default function ProjectTeamLoading() {
  return (
    <div aria-label="Proje ekibi yükleniyor" aria-busy="true">
      <div className="h-36 animate-pulse rounded-[22px] bg-white/[0.03] motion-reduce:animate-none" />
      <div className="mt-5 h-20 animate-pulse rounded-[18px] bg-white/[0.025] motion-reduce:animate-none" />
      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <TeamRoleSkeleton />
        <TeamRoleSkeleton />
      </div>
    </div>
  );
}

