"use client";

import { useEffect, useRef } from "react";
import { ArrowRight, Radio } from "lucide-react";
import VoiceRoomCard, { type VoiceRoom } from "./VoiceRoomCard";

const VOICE_ROOMS: VoiceRoom[] = [
  {
    slug: "gece-kodlama",
    name: "Gece Kodlama",
    category: "Yazılım",
    privacy: "Herkese Açık",
    participants: 5,
    capacity: 8,
    topic: "Unreal Engine 5 multiplayer sistemi",
    speaker: "Erhan",
    avatars: ["ER", "AY", "SD", "MK"],
    featured: true,
  },
  {
    slug: "blender-atolyesi",
    name: "Blender Atölyesi",
    category: "3D Tasarım",
    privacy: "Şifreli",
    participants: 3,
    capacity: 6,
    topic: "Low-poly çevre modelleme",
    speaker: "Ece",
    avatars: ["EC", "ZE", "BK"],
  },
  {
    slug: "oyun-fikri-gelistirme",
    name: "Oyun Fikri Geliştirme",
    category: "Game Design",
    privacy: "Sadece Davetliler",
    participants: 4,
    capacity: 10,
    topic: "Yeni jam fikirleri",
    speaker: "Mert",
    avatars: ["ME", "NA", "IL", "DO"],
  },
  {
    slug: "indie-oyun-sohbeti",
    name: "Indie Oyun Sohbeti",
    category: "Topluluk",
    privacy: "Herkese Açık",
    participants: 7,
    capacity: 12,
    topic: "Bağımsız oyun geliştirme",
    speaker: "Ayşe",
    avatars: ["AY", "EL", "OA", "CT"],
  },
];

export default function LiveVoiceRooms({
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
      id="canli-sesli-odalar"
      aria-labelledby={pageMode ? undefined : "live-voice-rooms-title"}
      aria-label={pageMode ? "Canlı Sesli Odalar" : undefined}
      className={`live-voice-rooms relative isolate overflow-hidden bg-[var(--kal-background)] px-4 sm:px-6 lg:px-8 ${
        pageMode
          ? "pb-20 pt-9 sm:pb-24 sm:pt-10 lg:pb-28"
          : "py-20 sm:py-24 lg:py-28"
      }`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <span className="absolute left-[4%] top-12 h-80 w-80 rounded-full bg-emerald-600/[0.045] blur-[125px]" />
        <span className="absolute right-[3%] bottom-0 h-96 w-96 rounded-full bg-violet-700/[0.06] blur-[140px]" />
      </div>

      <div className="relative z-10 mx-auto max-w-[1280px]">
        {!pageMode && (
          <header className="voice-heading mx-auto max-w-3xl text-center">
          <div className="voice-eyebrow inline-flex items-center gap-2 rounded-full border border-emerald-400/15 bg-emerald-400/[0.07] px-3 py-2 text-[11px] font-bold uppercase tracking-[0.14em] text-emerald-400">
            <span
              aria-hidden="true"
              className="voice-live-dot h-1.5 w-1.5 rounded-full bg-emerald-400"
            />
            Şu Anda Canlı
          </div>
          <h2
            id="live-voice-rooms-title"
            className="voice-title mt-4 text-[clamp(2.15rem,4.5vw,4.15rem)] font-extrabold leading-[1.02] tracking-[-0.045em] text-[var(--kal-text)]"
          >
            Canlı Sesli <span className="text-violet-400">Odalar</span>
          </h2>
          <p className="voice-description mx-auto mt-4 max-w-2xl text-sm leading-6 text-[var(--kal-muted)] sm:text-base">
            Açık, şifreli veya davetli odalara katıl; birlikte konuş, üret ve
            paylaş.
          </p>
          </header>
        )}

        <div
          className={`grid gap-4 min-[768px]:grid-cols-2 lg:gap-5 ${
            pageMode ? "" : "mt-10 lg:mt-12"
          }`}
        >
          {VOICE_ROOMS.map((room, index) => (
            <VoiceRoomCard key={room.slug} room={room} index={index} />
          ))}
        </div>

        <div className="voice-footer-cta mt-9 flex justify-center sm:mt-10">
          <a
            href="/sesli-odalar"
            className="group inline-flex min-h-11 items-center justify-center gap-2.5 rounded-2xl border border-violet-400/30 bg-violet-500/[0.045] px-7 py-2.5 text-sm font-semibold text-[var(--kal-text)] transition-[transform,border-color,background-color,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:border-violet-400/55 hover:bg-violet-500/[0.08] hover:shadow-[0_12px_34px_rgba(124,58,237,0.16)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--kal-background)]"
          >
            <Radio aria-hidden="true" size={16} />
            Tüm Sesli Odaları Gör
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
