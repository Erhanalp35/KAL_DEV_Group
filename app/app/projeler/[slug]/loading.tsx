export default function ProjectDetailsLoading() {
  return (
    <div
      aria-label="Proje ayrıntıları yükleniyor"
      aria-busy="true"
      className="animate-pulse motion-reduce:animate-none"
    >
      <div className="h-[330px] rounded-[24px] border border-white/[0.06] bg-white/[0.03]" />
      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1fr)_310px]">
        <div className="h-72 rounded-[22px] border border-white/[0.06] bg-white/[0.025]" />
        <div className="h-72 rounded-[22px] border border-white/[0.06] bg-white/[0.025]" />
      </div>
    </div>
  );
}
