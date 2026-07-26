export default function AppLoading() {
  return (
    <div
      role="status"
      aria-label="Sayfa yükleniyor"
      className="animate-pulse space-y-5"
    >
      <div className="h-8 w-56 rounded-xl bg-white/[0.06]" />
      <div className="h-4 w-96 max-w-full rounded-lg bg-white/[0.035]" />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {[0, 1, 2].map((item) => (
          <div
            key={item}
            className="h-52 rounded-[22px] border border-white/[0.05] bg-white/[0.025]"
          />
        ))}
      </div>
    </div>
  );
}
