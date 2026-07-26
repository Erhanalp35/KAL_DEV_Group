export default function ProjectCardSkeleton() {
  return (
    <div className="animate-pulse rounded-[22px] border border-white/[0.06] bg-white/[0.025] p-4 motion-reduce:animate-none">
      <div className="h-20 rounded-[16px] bg-white/[0.045]" />
      <div className="mt-5 h-5 w-2/3 rounded-md bg-white/[0.06]" />
      <div className="mt-3 h-3 w-full rounded bg-white/[0.04]" />
      <div className="mt-2 h-3 w-4/5 rounded bg-white/[0.04]" />
      <div className="mt-5 flex gap-2">
        <div className="h-7 w-20 rounded-full bg-white/[0.045]" />
        <div className="h-7 w-24 rounded-full bg-white/[0.045]" />
      </div>
      <div className="mt-5 h-10 rounded-[13px] bg-white/[0.05]" />
    </div>
  );
}
