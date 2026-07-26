import Link from "next/link";
import { ArrowLeft, BriefcaseBusiness } from "lucide-react";

export default function TeamRoleNotFound() {
  return (
    <section className="flex min-h-[420px] flex-col items-center justify-center rounded-[24px] border border-dashed border-white/[0.1] bg-white/[0.025] px-5 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-[18px] border border-violet-400/15 bg-violet-500/[0.08] text-violet-300">
        <BriefcaseBusiness aria-hidden="true" size={24} />
      </span>
      <h2 className="mt-5 text-xl font-semibold text-zinc-100">
        Ekip ilanı bulunamadı
      </h2>
      <p className="mt-2 max-w-md text-sm leading-6 text-zinc-500">
        Bu ilan kaldırılmış olabilir veya ilanı görüntüleme yetkin bulunmayabilir.
      </p>
      <Link
        href="/app/ekip-bul"
        className="mt-5 inline-flex h-10 items-center gap-2 rounded-[13px] border border-white/[0.09] bg-white/[0.04] px-4 text-xs font-semibold text-zinc-200 transition-colors duration-200 hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/65"
      >
        <ArrowLeft aria-hidden="true" size={15} />
        Ekip Bul’a Dön
      </Link>
    </section>
  );
}

