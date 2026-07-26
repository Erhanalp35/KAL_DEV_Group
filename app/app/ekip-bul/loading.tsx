import TeamRoleSkeleton from "@/components/team/TeamRoleSkeleton";

export default function TeamRolesLoading() {
  return (
    <div aria-label="Ekip ilanları yükleniyor" aria-busy="true">
      <div className="h-36 animate-pulse rounded-[22px] bg-white/[0.03] motion-reduce:animate-none" />
      <div className="mt-5 h-32 animate-pulse rounded-[20px] bg-white/[0.025] motion-reduce:animate-none" />
      <div className="mt-5 grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
        {Array.from({ length: 6 }, (_, index) => (
          <TeamRoleSkeleton key={index} />
        ))}
      </div>
    </div>
  );
}

