"use client";

import { useEffect, useRef } from "react";
import { Sparkles } from "lucide-react";
import AwardCard, { type Award } from "./AwardCard";

export const DEFAULT_AWARDS: Award[] = [
  {
    category: "Haftanın Oyunu",
    period: "Hafta 31",
    title: "Project Nebula",
    description:
      "Kayıp bir yıldız sisteminde ekip çalışmasını merkeze alan atmosferik keşif oyunu.",
    participantCount: 4,
    rating: "0.0",
    likes: "0",
    dislikes: "0",
    comments: "0",
    tone: "violet",
    avatars: ["EN", "AY", "SD"],
  },
  {
    category: "Haftanın Tasarımı",
    period: "Hafta 31",
    title: "Echoes UI System",
    description:
      "Bilim kurgu oyunları için erişilebilirlik odaklı, modüler arayüz tasarım sistemi.",
    participantCount: 3,
    rating: "0.0",
    likes: "0",
    dislikes: "0",
    comments: "0",
    tone: "blue",
    avatars: ["SE", "NK", "BL"],
  },
  {
    category: "Yılın Oyunu",
    period: "2026",
    title: "Anatolia: First Light",
    description:
      "Anadolu mitolojisini modern aksiyon ve güçlü bir anlatımla buluşturan bağımsız yapım.",
    participantCount: 8,
    rating: "0.0",
    likes: "0",
    dislikes: "0",
    comments: "0",
    tone: "gold",
    prestigious: true,
    avatars: ["MK", "ZE", "DA"],
  },
  {
    category: "Yılın Tasarımı",
    period: "2026",
    title: "Lumen Worlds",
    description:
      "Işık, renk ve hareket üzerinden yaşayan dünyalar kuran özgün çevre tasarımı.",
    participantCount: 5,
    rating: "0.0",
    likes: "0",
    dislikes: "0",
    comments: "0",
    tone: "rose",
    prestigious: true,
    avatars: ["EL", "OA", "CT"],
  },
];

export default function FeaturedAwards({
  awards = DEFAULT_AWARDS,
}: {
  awards?: Award[];
}) {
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
      { threshold: 0.12 },
    );

    observer.observe(section);

    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="one-cikanlar"
      aria-labelledby="featured-awards-title"
      className="featured-awards relative isolate overflow-hidden bg-[var(--kal-background)] px-4 py-20 sm:px-6 sm:py-24 lg:px-8 lg:py-28"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <span className="absolute left-[8%] top-1/4 h-80 w-80 rounded-full bg-violet-700/[0.07] blur-[120px]" />
        <span className="absolute right-[4%] top-1/3 h-96 w-96 rounded-full bg-blue-700/[0.055] blur-[140px]" />
      </div>

      <div className="relative z-10 mx-auto max-w-[1280px]">
        <header className="featured-awards-heading mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-violet-400/15 bg-violet-500/[0.08] px-3 py-2 text-[11px] font-bold uppercase tracking-[0.14em] text-violet-400">
            <Sparkles aria-hidden="true" size={14} />
            Topluluk vitrini
          </div>
          <h2
            id="featured-awards-title"
            className="mt-4 text-[clamp(2.15rem,4.5vw,4.25rem)] font-extrabold leading-[1] tracking-[-0.045em] text-[var(--kal-text)]"
          >
            KAL DEV <span className="text-violet-400">Öne Çıkanlar</span>
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-6 text-[var(--kal-muted)] sm:text-base">
            Topluluğun seçtiği en başarılı oyunlar ve tasarımlar.
          </p>
        </header>

        <div className="mt-10 grid gap-4 min-[768px]:grid-cols-2 lg:mt-12 lg:gap-5">
          {awards.map((award, index) => (
            <AwardCard key={award.category} award={award} index={index} />
          ))}
        </div>

      </div>
    </section>
  );
}
