"use client";

import { useEffect, useRef } from "react";
import { ArrowRight, Compass, Sparkles } from "lucide-react";
import CommunityPostCard, {
  type CommunityPost,
} from "./CommunityPostCard";

const POSTS: CommunityPost[] = [
  {
    slug: "project-nebula-yeni-oynanis",
    author: "Erhan",
    initials: "ER",
    kind: "game",
    kindLabel: "Oyun Paylaşımı",
    time: "12 dk önce",
    title: "Project Nebula — Yeni oynanış videosu",
    description:
      "Co-op keşif sisteminin ilk oynanabilir sürümünü tamamladık.",
    tags: ["Unreal Engine 5", "Multiplayer", "Devlog"],
    likes: "428",
    comments: "46",
    views: "3.2K",
    featured: true,
  },
  {
    slug: "echoes-ui-envanter",
    author: "Ece",
    initials: "EC",
    kind: "design",
    kindLabel: "Tasarım",
    time: "28 dk önce",
    title: "Echoes UI — Envanter tasarımı",
    description:
      "Bilim kurgu temalı modüler envanter arayüzünün son sürümü.",
    tags: ["UI Design", "Figma", "Game Interface"],
    likes: "312",
    comments: "29",
    views: "2.1K",
  },
  {
    slug: "anatolia-first-light-bolum-4",
    author: "Mert",
    initials: "ME",
    kind: "devlog",
    kindLabel: "Devlog",
    time: "1 sa önce",
    title: "Anatolia: First Light — Bölüm 4",
    description:
      "Yeni görev sistemi, diyalog ağacı ve çevre anlatımı üzerine çalıştım.",
    tags: ["Devlog", "Unity", "Narrative Design"],
    likes: "267",
    comments: "38",
    views: "1.8K",
  },
  {
    slug: "pixel-forge-muzisyen-ariyor",
    author: "Ayşe",
    initials: "AY",
    kind: "team",
    kindLabel: "Ekip Duyurusu",
    time: "2 sa önce",
    title: "Pixel Forge ekibine müzisyen aranıyor",
    description:
      "2D roguelike projemiz için özgün müzik ve ses efektleri üretecek ekip arkadaşı arıyoruz.",
    tags: ["Ekip Arıyor", "Composer", "Sound Designer"],
    likes: "93",
    comments: "17",
    views: "860",
  },
  {
    slug: "low-poly-liman-cevresi",
    author: "Can",
    initials: "CA",
    kind: "threeD",
    kindLabel: "3D Tasarım",
    time: "3 sa önce",
    title: "Low-poly liman çevresi",
    description:
      "Blender’da hazırladığım stilize liman çevresinin ilk ışıklandırma testi.",
    tags: ["Blender", "3D Environment", "Low Poly"],
    likes: "354",
    comments: "31",
    views: "2.7K",
  },
];

const GRID_LAYOUTS = [
  "min-[850px]:col-span-2 min-[1200px]:col-span-7 min-[1200px]:row-span-2",
  "min-[1200px]:col-span-5",
  "min-[1200px]:col-span-5",
  "min-[1200px]:col-span-6",
  "min-[1200px]:col-span-6",
] as const;

export default function CommunityFeed({
  pageMode = false,
  ctaHref = "/topluluk",
}: {
  pageMode?: boolean;
  ctaHref?: string;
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
      { threshold: 0.1 },
    );

    observer.observe(section);

    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="topluluk-akisi"
      aria-labelledby={pageMode ? undefined : "community-feed-title"}
      aria-label={pageMode ? "Topluluk paylaşımları" : undefined}
      className={`community-feed relative isolate overflow-hidden bg-[var(--kal-section-alt)] px-4 sm:px-6 lg:px-8 ${
        pageMode
          ? "pb-20 pt-9 sm:pb-24 sm:pt-10 lg:pb-28"
          : "py-20 sm:py-24 lg:py-28"
      }`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <span className="absolute -left-48 top-20 h-96 w-96 rounded-full bg-violet-700/[0.06] blur-[135px]" />
        <span className="absolute -right-40 bottom-20 h-80 w-80 rounded-full bg-blue-700/[0.05] blur-[125px]" />
      </div>

      <div className="relative z-10 mx-auto max-w-[1280px]">
        {!pageMode && (
          <header className="community-heading mx-auto max-w-3xl text-center">
          <div className="community-eyebrow inline-flex items-center gap-2 rounded-full border border-violet-400/15 bg-violet-500/[0.08] px-3 py-2 text-[11px] font-bold uppercase tracking-[0.14em] text-violet-400">
            <Sparkles aria-hidden="true" size={14} />
            Topluluk Akışı
          </div>
          <h2
            id="community-feed-title"
            className="community-title mt-4 text-[clamp(2.15rem,4.5vw,4.15rem)] font-extrabold leading-[1.02] tracking-[-0.045em] text-[var(--kal-text)]"
          >
            Topluluktan Son <span className="text-violet-400">Paylaşımlar</span>
          </h2>
          <p className="community-description mx-auto mt-4 max-w-2xl text-sm leading-6 text-[var(--kal-muted)] sm:text-base">
            Yeni oyunları, tasarımları, geliştirme günlüklerini ve ekip
            duyurularını keşfet.
          </p>
          </header>
        )}

        <div
          className={`grid grid-cols-1 gap-4 min-[850px]:grid-cols-2 min-[1200px]:grid-cols-12 lg:gap-5 ${
            pageMode ? "" : "mt-10 lg:mt-12"
          }`}
        >
          {POSTS.map((post, index) => (
            <CommunityPostCard
              key={post.slug}
              post={post}
              index={index}
              layoutClassName={GRID_LAYOUTS[index]}
            />
          ))}
        </div>

        <div className="community-footer-cta mt-9 flex justify-center sm:mt-10">
          <a
            href={ctaHref}
            className="group inline-flex min-h-11 items-center justify-center gap-2.5 rounded-2xl border border-violet-400/30 bg-violet-500/[0.045] px-7 py-2.5 text-sm font-semibold text-[var(--kal-text)] transition-[transform,border-color,background-color,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:border-violet-400/55 hover:bg-violet-500/[0.08] hover:shadow-[0_12px_34px_rgba(124,58,237,0.16)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--kal-section-alt)]"
          >
            <Compass aria-hidden="true" size={16} />
            Topluluğu Keşfet
            <ArrowRight
              aria-hidden="true"
              size={16}
              className="transition-transform duration-200 ease-out group-hover:translate-x-0.5"
            />
          </a>
        </div>
      </div>
    </section>
  );
}
