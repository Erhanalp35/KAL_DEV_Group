"use client";

import { useEffect, useRef } from "react";
import { ArrowRight, SearchCheck } from "lucide-react";
import RecruitingProjectCard, {
  type RecruitingProject,
} from "./RecruitingProjectCard";

const PROJECTS: RecruitingProject[] = [
  {
    slug: "project-nebula",
    name: "Project Nebula",
    description:
      "Kayıp bir yıldız sisteminde ekip tabanlı keşif ve hayatta kalma deneyimi.",
    engine: "Unreal Engine 5",
    genre: "Co-op keşif oyunu",
    teamSize: 4,
    roles: [
      "Gameplay Developer",
      "3D Environment Artist",
      "Sound Designer",
    ],
    avatars: ["EN", "AY", "SD"],
    status: "Yeni",
    tone: "unreal",
  },
  {
    slug: "echoes-of-anatolia",
    name: "Echoes of Anatolia",
    description:
      "Anadolu söylencelerini seçim odaklı anlatı ve sinematik keşifle buluşturan macera.",
    engine: "Unity",
    genre: "Hikâye odaklı macera",
    teamSize: 6,
    roles: ["UI/UX Designer", "Animator", "Narrative Designer"],
    avatars: ["ZE", "BK", "NA"],
    status: "3 Açık Rol",
    tone: "unity",
  },
  {
    slug: "pixel-forge",
    name: "Pixel Forge",
    description:
      "Her koşuda yeniden şekillenen dünyalara sahip hızlı ve taktiksel bir 2D roguelike.",
    engine: "Godot",
    genre: "2D roguelike",
    teamSize: 3,
    roles: ["Pixel Artist", "GDScript Developer", "Composer"],
    avatars: ["MK", "IL", "DO"],
    status: "3 Açık Rol",
    tone: "godot",
  },
];

export default function RecruitingProjects({
  pageMode = false,
}: {
  pageMode?: boolean;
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
      id="gelistirici-arayan-projeler"
      aria-labelledby={pageMode ? undefined : "recruiting-projects-title"}
      aria-label={pageMode ? "Geliştirici Arayan Projeler" : undefined}
      className={`recruiting-projects relative isolate overflow-hidden bg-[var(--kal-section-alt)] px-4 sm:px-6 lg:px-8 ${
        pageMode
          ? "pb-20 pt-9 sm:pb-24 sm:pt-10 lg:pb-28"
          : "py-20 sm:py-24 lg:py-28"
      }`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <span className="absolute -left-40 top-16 h-80 w-80 rounded-full bg-violet-700/[0.065] blur-[120px]" />
        <span className="absolute -right-48 bottom-0 h-96 w-96 rounded-full bg-blue-700/[0.055] blur-[140px]" />
      </div>

      <div className="relative z-10 mx-auto max-w-[1280px]">
        {!pageMode && (
          <header className="recruiting-heading mx-auto max-w-3xl text-center">
            <div className="recruiting-eyebrow inline-flex items-center gap-2 rounded-full border border-violet-400/15 bg-violet-500/[0.08] px-3 py-2 text-[11px] font-bold uppercase tracking-[0.14em] text-violet-400">
              <SearchCheck aria-hidden="true" size={14} />
              Ekip Arayanlar
            </div>
            <h2
              id="recruiting-projects-title"
              className="recruiting-title mt-4 text-[clamp(2.15rem,4.5vw,4.15rem)] font-extrabold leading-[1.02] tracking-[-0.045em] text-[var(--kal-text)]"
            >
              Geliştirici Arayan{" "}
              <span className="text-violet-400">Projeler</span>
            </h2>
            <p className="recruiting-description mx-auto mt-4 max-w-2xl text-sm leading-6 text-[var(--kal-muted)] sm:text-base">
              Ekibini kur, açık rollere başvur ve yeni projelerde yerini al.
            </p>
          </header>
        )}

        <div
          className={`grid gap-4 min-[768px]:grid-cols-2 min-[1200px]:grid-cols-3 lg:gap-5 ${
            pageMode ? "" : "mt-10 lg:mt-12"
          }`}
        >
          {PROJECTS.map((project, index) => (
            <RecruitingProjectCard
              key={project.slug}
              project={project}
              index={index}
            />
          ))}
        </div>

        <div className="recruiting-footer-cta mt-9 flex justify-center sm:mt-10">
          <a
            href="/ilanlar"
            className="group inline-flex min-h-11 items-center justify-center gap-2.5 rounded-2xl border border-violet-400/30 bg-violet-500/[0.045] px-7 py-2.5 text-sm font-semibold text-[var(--kal-text)] transition-[transform,border-color,background-color,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:border-violet-400/55 hover:bg-violet-500/[0.08] hover:shadow-[0_12px_34px_rgba(124,58,237,0.16)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--kal-section-alt)]"
          >
            Tüm İlanları Gör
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
