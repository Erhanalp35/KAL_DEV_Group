"use client";

import type { CSSProperties, PointerEvent } from "react";
import {
  Crown,
  MessageCircle,
  Star,
  ThumbsDown,
  ThumbsUp,
  Trophy,
} from "lucide-react";
import Link from "next/link";

export type Award = {
  category: string;
  period: string;
  title: string;
  description: string;
  participantCount: number;
  rating: string;
  likes: string;
  dislikes: string;
  comments: string;
  tone: "violet" | "blue" | "gold" | "rose";
  prestigious?: boolean;
  avatars: string[];
  coverUrl?: string | null;
  slug?: string | null;
};

const COVER_STYLES: Record<Award["tone"], string> = {
  violet: "from-[#21153f] via-[#161b39] to-[#0d1020]",
  blue: "from-[#102946] via-[#171b3a] to-[#0c101d]",
  gold: "from-[#3d2b17] via-[#241b3f] to-[#100f1c]",
  rose: "from-[#3c172c] via-[#25193b] to-[#100f1d]",
};

const COVER_GLOWS: Record<Award["tone"], [string, string]> = {
  violet: ["bg-violet-400/20", "bg-blue-400/15"],
  blue: ["bg-cyan-400/15", "bg-violet-400/20"],
  gold: ["bg-amber-300/20", "bg-violet-400/20"],
  rose: ["bg-fuchsia-400/20", "bg-amber-300/15"],
};

const AVATAR_STYLES = [
  "bg-violet-500",
  "bg-blue-500",
  "bg-fuchsia-600",
] as const;

function resetParallax(element: HTMLElement) {
  element.style.setProperty("--award-x", "0px");
  element.style.setProperty("--award-y", "0px");
}

export default function AwardCard({
  award,
  index,
}: {
  award: Award;
  index: number;
}) {
  const handlePointerMove = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType === "touch") {
      return;
    }

    const bounds = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - bounds.left) / bounds.width - 0.5) * 12;
    const y = ((event.clientY - bounds.top) / bounds.height - 0.5) * 12;

    event.currentTarget.style.setProperty("--award-x", `${x.toFixed(2)}px`);
    event.currentTarget.style.setProperty("--award-y", `${y.toFixed(2)}px`);
  };

  return (
    <div
      className={`award-reveal award-enter-${
        index % 2 === 0 ? "left" : "right"
      }`}
      style={{ "--award-delay": `${index * 75}ms` } as CSSProperties}
    >
      <article
        onPointerMove={handlePointerMove}
        onPointerLeave={(event) => resetParallax(event.currentTarget)}
        className={`award-showcase group ${
          award.prestigious ? "award-prestigious" : ""
        }`}
      >
        <div
          style={
            award.coverUrl
              ? {
                  backgroundImage: `url(${JSON.stringify(award.coverUrl)})`,
                  backgroundPosition: "center",
                  backgroundRepeat: "no-repeat",
                  backgroundSize: "contain",
                }
              : undefined
          }
          className={`award-cover relative h-[190px] overflow-hidden rounded-[20px] bg-gradient-to-br min-[768px]:h-[205px] min-[1100px]:h-[220px] ${COVER_STYLES[award.tone]}`}
        >
          <span className="absolute inset-0 opacity-25 [background-image:linear-gradient(rgba(255,255,255,.08)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.08)_1px,transparent_1px)] [background-size:42px_42px]" />
          <span
            className={`absolute -left-16 -top-16 h-52 w-52 rounded-full blur-3xl ${COVER_GLOWS[award.tone][0]}`}
          />
          <span
            className={`absolute -bottom-20 -right-16 h-60 w-60 rounded-full blur-3xl ${COVER_GLOWS[award.tone][1]}`}
          />

          <div className="absolute inset-x-3.5 top-3.5 z-10 flex items-center justify-between gap-2 sm:inset-x-4 sm:top-4">
            <span className="inline-flex whitespace-nowrap items-center gap-1.5 rounded-full border border-white/10 bg-black/25 px-2.5 py-1.5 text-[9px] font-bold uppercase tracking-[0.11em] text-white/90 backdrop-blur-xl">
              {award.prestigious ? (
                <Crown aria-hidden="true" size={12} className="text-amber-300" />
              ) : (
                <Trophy
                  aria-hidden="true"
                  size={12}
                  className="text-violet-300"
                />
              )}
              {award.category}
            </span>
            <span className="whitespace-nowrap rounded-full border border-white/10 bg-black/25 px-2.5 py-1.5 text-[9px] font-bold uppercase tracking-[0.09em] text-white/70 backdrop-blur-xl">
              {award.period}
            </span>
          </div>

          {!award.coverUrl ? (
            <div className="award-cover-art absolute inset-0">
              <span className="absolute left-[17%] top-[34%] h-20 w-20 rotate-12 rounded-[24px] border border-white/15 bg-white/[0.055] shadow-2xl backdrop-blur-md sm:h-24 sm:w-24" />
              <span className="absolute right-[18%] top-[29%] h-28 w-20 -rotate-6 rounded-full border border-white/10 bg-white/[0.04] shadow-2xl backdrop-blur-md sm:h-32 sm:w-24" />
              <span className="absolute bottom-[17%] left-[34%] h-px w-[34%] bg-gradient-to-r from-transparent via-white/40 to-transparent" />
              <span className="absolute bottom-[13%] left-[45%] h-2 w-2 rounded-full bg-white/70 shadow-[0_0_22px_rgba(255,255,255,.6)]" />
            </div>
          ) : null}

          {award.prestigious && (
            <Crown
              aria-hidden="true"
              size={60}
              strokeWidth={1}
              className="absolute bottom-4 right-5 text-amber-200/[0.16]"
            />
          )}
        </div>

        <div className="px-1 pb-0.5 pt-4 sm:px-1.5">
          <h3 data-user-content className="text-xl font-bold tracking-[-0.025em] text-[var(--kal-text)] sm:text-[1.35rem]">
            {award.title}
          </h3>
          <p data-user-content className="mt-1.5 line-clamp-2 max-w-xl text-[13px] leading-5 text-[var(--kal-muted)]">
            {award.description}
          </p>

          <div className="mt-4 flex items-center justify-between gap-3 border-t border-[var(--kal-border)] pt-3.5">
            <div className="flex min-w-0 items-center">
              {award.avatars.map((avatar, avatarIndex) => (
                <span
                  key={avatar}
                  className={`award-avatar relative flex h-7 w-7 items-center justify-center rounded-full border-2 border-[var(--kal-surface-strong)] text-[8px] font-bold text-white ${
                    avatarIndex > 0 ? "-ml-2" : ""
                  } ${AVATAR_STYLES[avatarIndex]}`}
                  style={
                    {
                      zIndex: award.avatars.length - avatarIndex,
                      "--avatar-index": avatarIndex,
                    } as CSSProperties
                  }
                >
                  {avatar}
                </span>
              ))}
              <span className="ml-2.5 whitespace-nowrap text-[11px] font-medium text-[var(--kal-text-soft)]">
                {award.participantCount} Katılımcı
              </span>
            </div>

            <div className="flex shrink-0 items-center gap-0.5">
              <Star
                aria-hidden="true"
                size={12}
                className="fill-amber-300 text-amber-300"
              />
              <span className="ml-1 text-[11px] font-bold text-[var(--kal-text)]">
                {award.rating} / 5
              </span>
            </div>
          </div>

          <div className="mt-3.5 flex items-center gap-4 text-[11px] font-medium text-[var(--kal-muted)]">
            <span className="inline-flex items-center gap-1.5">
              <ThumbsUp aria-hidden="true" size={13} className="text-emerald-400" />
              {award.likes}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ThumbsDown aria-hidden="true" size={13} className="text-rose-400" />
              {award.dislikes}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MessageCircle
                aria-hidden="true"
                size={13}
                className="text-violet-400"
              />
              {award.comments}
            </span>
            {award.slug ? (
              <Link
                href={`/eserler/${award.slug}`}
                className="ml-auto font-semibold text-violet-400 hover:text-violet-300"
              >
                İncele
              </Link>
            ) : null}
          </div>
        </div>
      </article>
    </div>
  );
}
