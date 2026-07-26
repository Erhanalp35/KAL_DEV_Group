"use client";

import { AlertTriangle, RotateCcw } from "lucide-react";

export default function ProjectsError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <section className="flex min-h-[380px] flex-col items-center justify-center rounded-[24px] border border-rose-400/10 bg-rose-500/[0.035] px-5 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-[18px] border border-rose-400/15 bg-rose-500/[0.08] text-rose-300">
        <AlertTriangle aria-hidden="true" size={24} />
      </span>
      <h2 className="mt-5 text-xl font-semibold text-zinc-100">
        Projeler yüklenemedi
      </h2>
      <p className="mt-2 max-w-md text-sm leading-6 text-zinc-500">
        Geçici bir sorun oluştu. Bağlantını kontrol edip tekrar deneyebilirsin.
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-5 inline-flex h-10 items-center gap-2 rounded-[13px] border border-white/[0.09] bg-white/[0.04] px-4 text-xs font-semibold text-zinc-200 transition-colors duration-200 hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/65"
      >
        <RotateCcw aria-hidden="true" size={15} />
        Tekrar Dene
      </button>
    </section>
  );
}
