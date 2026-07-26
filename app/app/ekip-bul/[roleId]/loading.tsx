export default function TeamRoleDetailsLoading() {
  return (
    <div
      aria-label="Ekip ilanı yükleniyor"
      aria-busy="true"
      className="animate-pulse motion-reduce:animate-none"
    >
      <div className="h-36 rounded-[22px] bg-white/[0.03]" />
      <div className="mt-5 h-[330px] rounded-[24px] bg-white/[0.03]" />
      <div className="mt-5 grid gap-5 xl:grid-cols-[1fr_360px]">
        <div className="h-72 rounded-[22px] bg-white/[0.025]" />
        <div className="h-72 rounded-[22px] bg-white/[0.025]" />
      </div>
    </div>
  );
}

