"use client";

import { useEffect, useRef } from "react";
import { ArrowUpRight, Sparkles } from "lucide-react";
import WhyKalDevCards from "./WhyKalDevCards";

export default function WhyKalDev() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;

    if (!section) {
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          section.classList.add("is-visible");
          observer.disconnect();
        }
      },
      { threshold: 0.16 },
    );

    observer.observe(section);

    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="neden-kal-dev"
      aria-labelledby="why-kaldev-title"
      className="why-kaldev relative isolate overflow-hidden bg-[var(--kal-section-alt)] px-4 py-28 sm:px-6 sm:py-36 lg:px-8"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <span className="why-grid absolute inset-0" />
        <span className="absolute -left-56 top-24 h-[440px] w-[440px] rounded-full bg-violet-700/[0.11] blur-[120px]" />
        <span className="absolute -right-52 bottom-8 h-[480px] w-[480px] rounded-full bg-blue-700/[0.09] blur-[130px]" />
      </div>

      <div className="relative z-10 mx-auto grid max-w-[1440px] gap-16 min-[1100px]:grid-cols-[minmax(280px,0.62fr)_minmax(0,1.38fr)] min-[1100px]:gap-[clamp(64px,7vw,112px)]">
        <div className="min-w-0 min-[1100px]:sticky min-[1100px]:top-44 min-[1100px]:self-start">
          <div className="why-copy-enter inline-flex items-center gap-2 rounded-full border border-violet-400/15 bg-violet-500/[0.09] px-3 py-2 text-[11px] font-bold uppercase tracking-[0.13em] text-violet-400 backdrop-blur-xl">
            <Sparkles aria-hidden="true" size={14} />
            KAL DEV ile
          </div>

          <h2
            id="why-kaldev-title"
            className="why-copy-enter why-copy-delay-1 mt-6 max-w-[520px] text-[clamp(2.6rem,5vw,5rem)] font-extrabold leading-[0.98] tracking-[-0.05em] text-[var(--kal-text)]"
          >
            Neden
            <span className="block text-violet-400">KAL DEV?</span>
          </h2>

          <p className="why-copy-enter why-copy-delay-2 mt-6 max-w-[520px] text-base leading-7 text-[var(--kal-muted)] sm:text-lg sm:leading-8">
            Projeni paylaş, doğru ekibi bul ve üretimini güçlü bir portföye
            dönüştür.
          </p>

          <div className="why-copy-enter why-copy-delay-3 mt-8 flex max-w-[480px] items-start gap-3 border-l-2 border-violet-500/35 pl-4">
            <ArrowUpRight
              aria-hidden="true"
              size={18}
              className="mt-0.5 shrink-0 text-violet-400"
            />
            <p className="text-sm font-medium leading-6 text-[var(--kal-text-soft)]">
              Tek başına başlama. Fikrini topluluğun gücüyle birlikte tamamla.
            </p>
          </div>
        </div>

        <WhyKalDevCards />
      </div>
    </section>
  );
}
