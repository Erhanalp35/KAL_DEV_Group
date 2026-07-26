export default function ApplicationSkeleton() {
  return (
    <div className="animate-pulse rounded-[20px] border border-white/[0.05] bg-white/[0.025] p-5 motion-reduce:animate-none">
      <div className="flex items-center gap-3">
        <div className="h-12 w-12 rounded-[15px] bg-white/[0.055]" />
        <div className="flex-1">
          <div className="h-4 w-36 rounded-full bg-white/[0.06]" />
          <div className="mt-2 h-3 w-24 rounded-full bg-white/[0.04]" />
        </div>
        <div className="h-7 w-24 rounded-full bg-white/[0.05]" />
      </div>
      <div className="mt-5 grid gap-3 lg:grid-cols-2">
        <div className="h-28 rounded-[15px] bg-white/[0.035]" />
        <div className="h-28 rounded-[15px] bg-white/[0.035]" />
      </div>
      <div className="mt-4 h-10 rounded-[12px] bg-white/[0.045]" />
    </div>
  );
}

