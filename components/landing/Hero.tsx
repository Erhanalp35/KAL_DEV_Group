"use client";

import {
  useEffect,
  useRef,
  type PointerEvent as ReactPointerEvent,
} from "react";
import Link from "next/link";
import {
  Boxes,
  ChevronDown,
  Code2,
  Gamepad2,
  Mic2,
  Palette,
  Rocket,
  Sparkles,
  Users,
  type LucideIcon,
} from "lucide-react";
import HeroPreview from "./HeroPreview";

const PARALLAX_DISTANCE = 6;

type HeroStat = {
  label: string;
  icon: LucideIcon;
  iconClassName: string;
};

export type LandingHeroStats = {
  gameProjects: number;
  activeDevelopers: number;
  designs: number;
  liveRooms: number;
};

const HERO_STAT_META: HeroStat[] = [
  {
    label: "Oyun Projesi",
    icon: Gamepad2,
    iconClassName: "bg-violet-500/10 text-violet-400",
  },
  {
    label: "Aktif Geliştirici",
    icon: Users,
    iconClassName: "bg-blue-500/10 text-blue-400",
  },
  {
    label: "Tasarım",
    icon: Palette,
    iconClassName: "bg-fuchsia-500/10 text-fuchsia-400",
  },
  {
    label: "Canlı Oda",
    icon: Mic2,
    iconClassName: "bg-emerald-500/10 text-emerald-400",
  },
];

function HeroAtmosphere() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      <span className="hero-grid absolute inset-0" />
      <span className="hero-noise absolute inset-0" />
      <span className="hero-ambient hero-ambient-left absolute -left-44 top-8 h-[520px] w-[520px] rounded-full bg-violet-700/20 blur-[120px]" />
      <span className="hero-ambient hero-ambient-right absolute -right-52 top-52 h-[560px] w-[560px] rounded-full bg-blue-700/13 blur-[130px]" />
      <span className="hero-ambient hero-ambient-center absolute left-1/2 top-[38%] h-[380px] w-[380px] -translate-x-1/2 rounded-full bg-fuchsia-700/[0.07] blur-[130px]" />
    </div>
  );
}

function FloatingIcon({
  className,
  children,
}: {
  className: string;
  children: React.ReactNode;
}) {
  return (
    <span
      aria-hidden="true"
      className={`hero-floating-icon pointer-events-none absolute z-20 flex h-11 w-11 items-center justify-center rounded-2xl border border-[var(--kal-border)] bg-[var(--kal-surface)] text-violet-400 shadow-[0_14px_38px_rgba(0,0,0,0.24)] backdrop-blur-xl ${className}`}
    >
      {children}
    </span>
  );
}

function HeroStats({ stats }: { stats: LandingHeroStats }) {
  const values = [
    stats.gameProjects,
    stats.activeDevelopers,
    stats.designs,
    stats.liveRooms,
  ];

  return (
    <div className="mt-8 grid grid-cols-2 gap-3 min-[1100px]:grid-cols-4">
      {HERO_STAT_META.map((stat, index) => {
        const Icon = stat.icon;

        return (
          <div
            key={stat.label}
            className="hero-stat hero-enter flex min-h-[104px] flex-col justify-between rounded-2xl border border-[var(--kal-border)] bg-[var(--kal-control)] px-3.5 py-3.5 backdrop-blur-lg transition-[transform,background-color,border-color,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:border-violet-400/25 hover:bg-[var(--kal-control-hover)] hover:shadow-[0_12px_30px_rgba(0,0,0,0.12)] motion-reduce:transform-none"
            style={{ animationDelay: `${300 + index * 55}ms` }}
          >
            <span
              className={`flex h-8 w-8 items-center justify-center rounded-xl ${stat.iconClassName}`}
            >
              <Icon aria-hidden="true" size={15} />
            </span>
            <span>
              <strong className="block text-xl font-bold tracking-[-0.025em] text-[var(--kal-text)] sm:text-2xl">
                {values[index].toLocaleString("tr-TR")}
              </strong>
              <span className="mt-1 block whitespace-nowrap text-[10px] font-medium text-[var(--kal-muted)] sm:text-[11px]">
                {stat.label}
              </span>
            </span>
          </div>
        );
      })}
    </div>
  );
}

export default function Hero({ stats }: { stats: LandingHeroStats }) {
  const heroRef = useRef<HTMLElement>(null);

  useEffect(() => {
    let scrollFrame: number | null = null;

    const updateScrollScale = () => {
      scrollFrame = null;

      if (!heroRef.current) {
        return;
      }

      const heroHeight = Math.max(heroRef.current.offsetHeight, 1);
      const scrollProgress = Math.min(Math.max(window.scrollY / heroHeight, 0), 1);
      const scrollScale = 1 + scrollProgress * 0.012;

      heroRef.current.style.setProperty(
        "--hero-scroll-scale",
        scrollScale.toFixed(4),
      );
    };

    const handleScroll = () => {
      if (scrollFrame === null) {
        scrollFrame = window.requestAnimationFrame(updateScrollScale);
      }
    };

    updateScrollScale();
    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleScroll);

      if (scrollFrame !== null) {
        window.cancelAnimationFrame(scrollFrame);
      }
    };
  }, []);

  const handlePointerMove = (event: ReactPointerEvent<HTMLElement>) => {
    if (event.pointerType === "touch") {
      return;
    }

    const bounds = event.currentTarget.getBoundingClientRect();
    const horizontalPosition =
      ((event.clientX - bounds.left) / bounds.width - 0.5) *
      PARALLAX_DISTANCE *
      2;
    const verticalPosition =
      ((event.clientY - bounds.top) / bounds.height - 0.5) *
      PARALLAX_DISTANCE *
      2;

    heroRef.current?.style.setProperty(
      "--hero-x",
      `${horizontalPosition.toFixed(2)}px`,
    );
    heroRef.current?.style.setProperty(
      "--hero-y",
      `${verticalPosition.toFixed(2)}px`,
    );
    heroRef.current?.style.setProperty("--hero-x-inverse", "0px");
    heroRef.current?.style.setProperty(
      "--hero-y-inverse",
      `${(-verticalPosition).toFixed(2)}px`,
    );
  };

  const resetParallax = () => {
    heroRef.current?.style.setProperty("--hero-x", "0px");
    heroRef.current?.style.setProperty("--hero-y", "0px");
    heroRef.current?.style.setProperty("--hero-x-inverse", "0px");
    heroRef.current?.style.setProperty("--hero-y-inverse", "0px");
  };

  return (
    <section
      ref={heroRef}
      aria-labelledby="hero-title"
      onPointerMove={handlePointerMove}
      onPointerLeave={resetParallax}
      className="kaldev-hero relative isolate min-h-[90svh] overflow-hidden bg-[var(--kal-background)] px-4 pb-28 pt-[124px] sm:px-6 min-[768px]:pt-[190px] lg:px-8"
    >
      <HeroAtmosphere />

      <div className="relative z-10 mx-auto grid max-w-[1440px] items-center gap-[clamp(48px,6vw,96px)] min-[1000px]:grid-cols-[minmax(0,0.9fr)_minmax(520px,1.1fr)]">
        <div className="relative z-30 mx-auto min-w-0 w-full max-w-[700px] min-[1000px]:mx-0 min-[1000px]:max-w-full">
          <div className="hero-fade inline-flex items-center gap-2 rounded-full border border-violet-400/15 bg-violet-500/[0.09] px-3.5 py-2 text-xs font-semibold tracking-[0.025em] text-violet-300 backdrop-blur-xl sm:text-[13px]">
            <span aria-hidden="true">🎮</span>
            Türkiye&apos;nin Yeni Oyun Geliştirme Platformu
          </div>

          <h1
            id="hero-title"
            className="hero-rise mt-7 max-w-full text-[clamp(2.625rem,10.8vw,4rem)] font-extrabold leading-[0.96] tracking-[-0.045em] min-[1000px]:text-[clamp(2.75rem,4.4vw,4rem)] min-[1250px]:text-[clamp(3.4rem,4.6vw,4.625rem)]"
          >
            <span className="block text-[var(--kal-text)]">Fikirlerini</span>
            <span className="block text-violet-400 min-[480px]:whitespace-nowrap">
              Gerçek Oyunlara
            </span>
            <span className="block text-[var(--kal-text)]">Dönüştür.</span>
          </h1>

          <p className="hero-rise hero-delay-1 mt-7 max-w-[600px] text-base leading-7 text-[var(--kal-muted)] sm:text-lg sm:leading-8">
            Projelerini paylaş, doğru ekibi kur ve sesli odalarda birlikte
            geliştir. Ürettiklerini güçlü bir portföye dönüştür.
          </p>

          <div className="mt-8 flex flex-col flex-wrap gap-3 sm:flex-row min-[1000px]:flex-col min-[1100px]:flex-row">
            <Link
              href="#basla"
              className="hero-action hero-action-primary group flex h-[54px] w-full items-center justify-center gap-2.5 whitespace-nowrap rounded-2xl bg-[#7C3AED] px-6 text-sm font-semibold text-white shadow-[0_12px_34px_rgba(124,58,237,0.26)] transition-[transform,background-color,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:bg-[#8B5CF6] hover:shadow-[0_16px_40px_rgba(124,58,237,0.34)] active:translate-y-px focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400/70 sm:w-auto sm:min-w-[174px] min-[1000px]:w-full min-[1100px]:w-auto motion-reduce:transform-none"
            >
              <Rocket
                aria-hidden="true"
                size={18}
                className="transition-transform duration-200 ease-out group-hover:translate-x-0.5 motion-reduce:transform-none"
              />
              Hemen Başla
            </Link>
            <Link
              href="#projeler"
              className="hero-action hero-action-secondary flex h-[54px] w-full items-center justify-center gap-2.5 whitespace-nowrap rounded-2xl border border-[var(--kal-border)] bg-[var(--kal-control)] px-6 text-sm font-semibold text-[var(--kal-text-soft)] backdrop-blur-xl transition-[transform,color,background-color,border-color] duration-200 ease-out hover:-translate-y-0.5 hover:border-violet-500/25 hover:bg-[var(--kal-control-hover)] hover:text-[var(--kal-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/60 sm:w-auto sm:min-w-[190px] min-[1000px]:w-full min-[1100px]:w-auto motion-reduce:transform-none"
            >
              <Gamepad2 aria-hidden="true" size={18} />
              Projeleri Keşfet
            </Link>
          </div>

          <HeroStats stats={stats} />
        </div>

        <div className="hero-preview-enter relative isolate mx-auto min-w-0 w-full max-w-[660px] min-[1000px]:ml-auto min-[1000px]:mr-0 min-[1000px]:max-w-[clamp(520px,48vw,680px)]">
          <div className="hero-parallax-main">
            <HeroPreview />
          </div>

          <div className="hero-parallax-inverse pointer-events-none absolute inset-0 z-20">
            <FloatingIcon className="left-2 top-[14%] hero-float-a">
              <Gamepad2 size={19} />
            </FloatingIcon>
            <FloatingIcon className="right-2 top-[22%] hero-float-b max-sm:hidden">
              <Palette size={19} />
            </FloatingIcon>
            <FloatingIcon className="left-2 bottom-[17%] hero-float-c">
              <Code2 size={19} />
            </FloatingIcon>
            <FloatingIcon className="right-[9%] -bottom-5 hero-float-a">
              <Boxes size={19} />
            </FloatingIcon>
            <FloatingIcon className="left-[24%] -top-5 hero-float-b max-sm:hidden">
              <Users size={19} />
            </FloatingIcon>
            <FloatingIcon className="right-1 bottom-[34%] hero-float-c max-sm:hidden">
              <Sparkles size={19} />
            </FloatingIcon>
          </div>
        </div>
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-36 bg-[linear-gradient(to_bottom,transparent,var(--kal-background))]"
      />
      <div
        aria-hidden="true"
        className="hero-scroll-cue absolute bottom-7 left-1/2 z-20 hidden -translate-x-1/2 flex-col items-center gap-1.5 text-[var(--kal-muted)] min-[768px]:flex"
      >
        <span className="text-[9px] font-semibold uppercase tracking-[0.16em]">
          Devamını keşfet
        </span>
        <ChevronDown size={15} />
      </div>
    </section>
  );
}
