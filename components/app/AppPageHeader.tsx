export default function AppPageHeader({ title }: { title: string }) {
  return (
    <section className="rounded-[22px] border border-white/[0.07] bg-white/[0.03] px-5 py-7 shadow-[inset_0_1px_0_rgba(255,255,255,0.025)] backdrop-blur-xl sm:px-7 sm:py-9">
      <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-violet-400">
        KAL DEV Çalışma Alanı
      </p>
      <h2 className="mt-2 text-2xl font-bold tracking-[-0.035em] text-zinc-50 sm:text-3xl">
        {title}
      </h2>
    </section>
  );
}
