export default function TeamRoleSkeleton() {
  return (
    <div className="h-[390px] animate-pulse rounded-[22px] border border-white/[0.05] bg-white/[0.025] p-5 motion-reduce:animate-none">
      <div className="h-3 w-28 rounded-full bg-white/[0.055]" />
      <div className="mt-4 h-6 w-2/3 rounded-lg bg-white/[0.06]" />
      <div className="mt-4 h-3 w-full rounded-full bg-white/[0.045]" />
      <div className="mt-2 h-3 w-5/6 rounded-full bg-white/[0.04]" />
      <div className="mt-5 flex gap-2">
        <div className="h-7 w-24 rounded-lg bg-white/[0.05]" />
        <div className="h-7 w-20 rounded-lg bg-white/[0.045]" />
      </div>
      <div className="mt-6 h-16 rounded-[14px] bg-white/[0.035]" />
      <div className="mt-6 h-11 rounded-[14px] bg-white/[0.05]" />
    </div>
  );
}

