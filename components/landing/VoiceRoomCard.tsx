import type { CSSProperties } from "react";
import {
  ArrowUpRight,
  Globe2,
  LockKeyhole,
  Mic2,
  UserRoundCheck,
  Users,
} from "lucide-react";

export type VoiceRoom = {
  slug: string;
  name: string;
  category: string;
  privacy: "Herkese Açık" | "Şifreli" | "Sadece Davetliler";
  participants: number;
  capacity: number;
  topic: string;
  speaker: string;
  avatars: string[];
  featured?: boolean;
};

const AVATAR_COLORS = [
  "bg-violet-500",
  "bg-blue-500",
  "bg-fuchsia-600",
  "bg-cyan-600",
] as const;

function PrivacyBadge({ privacy }: { privacy: VoiceRoom["privacy"] }) {
  if (privacy === "Şifreli") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-400/20 bg-violet-500/[0.08] px-2.5 py-1.5 text-[9px] font-bold uppercase tracking-[0.1em] text-violet-400">
        <LockKeyhole aria-hidden="true" size={12} />
        Şifreli
      </span>
    );
  }

  if (privacy === "Sadece Davetliler") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-400/20 bg-blue-500/[0.08] px-2.5 py-1.5 text-[9px] font-bold uppercase tracking-[0.1em] text-blue-400">
        <UserRoundCheck aria-hidden="true" size={12} />
        Davetli
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/20 bg-emerald-400/[0.08] px-2.5 py-1.5 text-[9px] font-bold uppercase tracking-[0.1em] text-emerald-400">
      <Globe2 aria-hidden="true" size={12} />
      Açık
    </span>
  );
}

export default function VoiceRoomCard({
  room,
  index,
}: {
  room: VoiceRoom;
  index: number;
}) {
  return (
    <div
      className="voice-card-reveal"
      style={{ "--voice-delay": `${index * 80}ms` } as CSSProperties}
    >
      <article
        className={`voice-room-card group ${
          room.featured ? "voice-room-featured" : ""
        }`}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h3 className="text-xl font-bold tracking-[-0.025em] text-[var(--kal-text)] sm:text-[1.35rem]">
              {room.name}
            </h3>
            <span className="mt-1.5 block text-[10px] font-bold uppercase tracking-[0.11em] text-violet-400">
              {room.category}
            </span>
          </div>
          <PrivacyBadge privacy={room.privacy} />
        </div>

        <div
          className={`voice-prototype relative mt-4 overflow-hidden rounded-[18px] border p-4 ${
            room.featured
              ? "border-emerald-400/15 bg-emerald-400/[0.045]"
              : "border-[var(--kal-border)] bg-[var(--kal-control)]"
          }`}
        >
          <span className="pointer-events-none absolute -right-14 -top-16 h-36 w-36 rounded-full bg-violet-500/[0.1] blur-3xl" />

          <div className="relative flex items-center justify-between gap-4">
            <div className="flex min-w-0 items-center">
              {room.avatars.slice(0, 4).map((avatar, avatarIndex) => (
                <span
                  key={avatar}
                  className={`voice-avatar relative flex h-9 w-9 items-center justify-center rounded-full border-2 text-[9px] font-bold text-white ${
                    avatarIndex > 0 ? "-ml-2" : ""
                  } ${
                    avatarIndex === 0
                      ? "voice-speaker-avatar border-emerald-400/70"
                      : "border-[var(--kal-surface-strong)]"
                  } ${AVATAR_COLORS[avatarIndex]}`}
                  style={
                    {
                      zIndex: room.avatars.length - avatarIndex,
                      "--voice-avatar-delay": `${260 + avatarIndex * 50}ms`,
                    } as CSSProperties
                  }
                >
                  {avatar}
                </span>
              ))}
            </div>

            <div
              className="voice-wave flex h-7 shrink-0 items-center gap-1 rounded-xl border border-emerald-400/15 bg-emerald-400/[0.06] px-2.5"
              aria-label="Canlı ses etkinliği"
            >
              {[0, 1, 2, 3].map((bar) => (
                <span
                  key={bar}
                  aria-hidden="true"
                  className="voice-wave-bar block w-0.5 rounded-full bg-emerald-400"
                  style={{ "--wave-index": bar } as CSSProperties}
                />
              ))}
            </div>
          </div>

          <div className="relative mt-4 flex flex-wrap items-end justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold text-emerald-400">
                {room.speaker} konuşuyor
              </p>
              <p className="mt-1 text-sm font-medium leading-5 text-[var(--kal-text-soft)]">
                {room.topic}
              </p>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1.5 text-[11px] font-medium text-[var(--kal-muted)]">
              <Users aria-hidden="true" size={13} />
              {room.participants}/{room.capacity}
            </span>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2.5 max-[479px]:grid-cols-1">
          <button
            type="button"
            className="voice-join-button group/join inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-[15px] bg-violet-600 px-4 text-sm font-semibold text-white shadow-[0_10px_28px_rgba(124,58,237,0.17)] transition-[transform,background-color,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:bg-violet-500 hover:shadow-[0_14px_34px_rgba(124,58,237,0.28)] active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--kal-surface)]"
          >
            <Mic2
              aria-hidden="true"
              size={16}
              className="transition-transform duration-200 ease-out group-hover/join:translate-x-0.5"
            />
            Katıl
          </button>
          <a
            href={`/sesli-odalar/${room.slug}`}
            className="inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-[15px] border border-[var(--kal-border)] bg-[var(--kal-control)] px-4 text-sm font-semibold text-[var(--kal-text-soft)] transition-[transform,border-color,background-color,color] duration-200 ease-out hover:-translate-y-0.5 hover:border-violet-400/25 hover:bg-[var(--kal-control-hover)] hover:text-[var(--kal-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--kal-surface)]"
          >
            Detaylar
            <ArrowUpRight aria-hidden="true" size={15} />
          </a>
        </div>
      </article>
    </div>
  );
}
