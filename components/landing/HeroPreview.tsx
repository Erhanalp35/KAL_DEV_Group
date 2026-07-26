import {
  Bell,
  ChevronRight,
  Code2,
  Gamepad2,
  MessageCircle,
  Mic2,
  Palette,
  Play,
  Sparkles,
  Users,
} from "lucide-react";

function AvatarStack() {
  const members = ["EA", "MK", "SY"];

  return (
    <div className="flex -space-x-2">
      {members.map((member, index) => (
        <span
          key={member}
          className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#12131b] text-[9px] font-bold text-white"
          style={{
            backgroundColor: ["#7C3AED", "#2563EB", "#DB2777"][index],
          }}
        >
          {member}
        </span>
      ))}
    </div>
  );
}

function CodePreview() {
  return (
    <div className="rounded-2xl border border-[var(--kal-border)] bg-[#08090d]/80 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.03)]">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Code2 aria-hidden="true" size={15} className="text-violet-400" />
          <span className="font-mono text-[10px] text-zinc-400">
            PlayerMovement.cs
          </span>
        </div>
        <span className="h-2 w-2 rounded-full bg-emerald-400" />
      </div>
      <div className="space-y-1.5 font-mono text-[9px] leading-none">
        <div className="flex gap-2">
          <span className="text-zinc-700">01</span>
          <span className="text-fuchsia-400">public void</span>
          <span className="text-blue-300">MovePlayer()</span>
        </div>
        <div className="flex gap-2">
          <span className="text-zinc-700">02</span>
          <span className="text-zinc-500">{"{"}</span>
        </div>
        <div className="flex gap-2 rounded-md bg-violet-500/[0.07] py-1 pl-3">
          <span className="text-zinc-700">03</span>
          <span className="text-violet-300">velocity</span>
          <span className="text-zinc-400">= input * speed;</span>
        </div>
        <div className="flex gap-2 rounded-md py-1 pl-3">
          <span className="text-zinc-700">04</span>
          <span className="text-blue-300">controller.Move</span>
          <span className="text-zinc-400">(velocity);</span>
        </div>
        <div className="flex gap-2">
          <span className="text-zinc-700">05</span>
          <span className="text-zinc-500">{"}"}</span>
        </div>
      </div>
    </div>
  );
}

export default function HeroPreview() {
  return (
    <div className="relative rounded-[30px] border border-[var(--kal-border)] bg-[var(--kal-surface)] p-2.5 shadow-[0_35px_100px_rgba(0,0,0,0.42),inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-2xl sm:p-3">
      <span
        aria-hidden="true"
        className="absolute -inset-px -z-10 rounded-[31px] bg-violet-500/10 blur-xl"
      />

      <div className="overflow-hidden rounded-[23px] border border-[var(--kal-border)] bg-[#0b0c12]/95">
        <div className="flex h-14 items-center justify-between border-b border-white/[0.07] px-4 sm:px-5">
          <div className="flex items-center gap-3">
            <div className="flex gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-400/70" />
              <span className="h-2.5 w-2.5 rounded-full bg-amber-400/70" />
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/70" />
            </div>
            <span className="hidden h-4 w-px bg-white/[0.08] sm:block" />
            <span className="text-[10px] font-semibold tracking-[0.12em] text-zinc-500 sm:text-xs">
              KAL DEV / STUDIO
            </span>
          </div>
          <button
            type="button"
            aria-label="Bildirimleri aç"
            className="relative flex h-8 w-8 items-center justify-center rounded-xl bg-white/[0.05] text-zinc-400 transition-colors duration-200 hover:bg-white/[0.09] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/60"
          >
            <Bell aria-hidden="true" size={15} />
            <span className="hero-notification-dot absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-violet-400" />
          </button>
        </div>

        <div className="grid gap-3 p-3 sm:grid-cols-[1.2fr_0.8fr] sm:p-4">
          <div className="relative min-h-[238px] overflow-hidden rounded-[20px] border border-white/[0.07] bg-[#11131c] p-4">
            <div
              aria-hidden="true"
              className="absolute -right-16 -top-20 h-56 w-56 rounded-full bg-violet-600/20 blur-[65px]"
            />
            <div className="relative z-10 flex items-start justify-between">
              <div>
                <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-violet-400">
                  Son Proje
                </span>
                <h2 className="mt-2 text-lg font-bold text-white">
                  Project Nebula
                </h2>
                <p className="mt-1 text-xs text-zinc-500">
                  Co-op keşif oyunu
                </p>
              </div>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-500/15 text-violet-300">
                <Gamepad2 aria-hidden="true" size={17} />
              </span>
            </div>

            <div className="relative z-10 mt-7 flex h-20 items-center justify-center">
              <div className="absolute h-20 w-20 rotate-45 rounded-[22px] border border-violet-400/20 bg-violet-500/10 shadow-[0_0_36px_rgba(124,58,237,0.18)]" />
              <div className="absolute h-12 w-12 -rotate-12 rounded-2xl border border-blue-400/20 bg-blue-500/10" />
              <Sparkles
                aria-hidden="true"
                size={24}
                className="relative z-10 text-violet-300"
              />
            </div>

            <div className="relative z-10 mt-5">
              <div className="mb-2 flex justify-between text-[10px] font-medium">
                <span className="text-zinc-400">Prototype Sprint</span>
                <span className="text-violet-300">72%</span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                <div className="h-full w-[72%] rounded-full bg-violet-500" />
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <div className="rounded-[20px] border border-white/[0.07] bg-[#11131c] p-4">
              <div className="flex items-center justify-between">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400">
                  <Mic2 aria-hidden="true" size={17} />
                </span>
                <span className="flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2 py-1 text-[9px] font-bold tracking-[0.08em] text-emerald-400">
                  <span className="hero-live-dot h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  CANLI
                </span>
              </div>
              <h3 className="mt-3 text-sm font-semibold text-white">
                Gece Kodlama
              </h3>
              <p className="mt-1 text-[10px] text-zinc-500">8 kişi konuşuyor</p>
              <div className="mt-3 flex items-center justify-between">
                <AvatarStack />
                <button
                  type="button"
                  aria-label="Sesli odaya katıl"
                  className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/[0.05] text-zinc-400 transition-colors hover:bg-violet-500/15 hover:text-violet-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/60"
                >
                  <ChevronRight aria-hidden="true" size={15} />
                </button>
              </div>
            </div>

            <div className="flex-1 rounded-[20px] border border-white/[0.07] bg-[#11131c] p-4">
              <div className="flex items-center gap-2">
                <Palette
                  aria-hidden="true"
                  size={16}
                  className="text-fuchsia-400"
                />
                <span className="text-xs font-semibold text-white">
                  Tasarım Akışı
                </span>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2">
                <span className="relative h-11 overflow-hidden rounded-xl bg-violet-500/20 p-1.5">
                  <span className="block h-2 w-2/3 rounded-full bg-violet-200/35" />
                  <span className="mt-1.5 block h-4 rounded-md bg-violet-300/15" />
                </span>
                <span className="relative h-11 overflow-hidden rounded-xl bg-fuchsia-500/15 p-1.5">
                  <span className="block h-4 rounded-md bg-fuchsia-200/20" />
                  <span className="mt-1.5 block h-1 w-1/2 rounded-full bg-fuchsia-200/30" />
                </span>
                <span className="relative h-11 overflow-hidden rounded-xl bg-blue-500/15 p-1.5">
                  <span className="block h-1 w-3/4 rounded-full bg-blue-200/30" />
                  <span className="mt-1.5 block h-5 rounded-md border border-blue-200/10" />
                </span>
              </div>
              <div className="mt-3 flex items-center justify-between">
                <span className="text-[10px] text-zinc-500">12 yeni çalışma</span>
                <Users aria-hidden="true" size={14} className="text-zinc-500" />
              </div>
            </div>
          </div>

          <CodePreview />

          <div className="flex flex-col gap-3">
            <div className="rounded-[18px] border border-white/[0.07] bg-[#11131c] p-3">
              <div className="flex items-start gap-2.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-fuchsia-500/10 text-fuchsia-300">
                  <MessageCircle aria-hidden="true" size={15} />
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-semibold text-white">
                      Mert
                    </span>
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  </div>
                  <p className="mt-1 truncate text-[10px] text-zinc-500">
                    Yeni bölüm tasarımı hazır, bakabilir misiniz?
                  </p>
                </div>
              </div>
            </div>

            <div className="hero-notification-card relative flex-1 overflow-hidden rounded-[18px] border border-white/[0.07] bg-[#11131c] p-3">
              <div
                aria-hidden="true"
                className="absolute -bottom-12 -right-12 h-32 w-32 rounded-full bg-blue-600/15 blur-[45px]"
              />
              <div className="relative z-10 flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-500/10 text-blue-300">
                  <Play aria-hidden="true" size={15} fill="currentColor" />
                </span>
                <div>
                  <span className="block text-xs font-semibold text-white">
                    Yeni build hazır
                  </span>
                  <span className="mt-1 block text-[10px] text-zinc-500">
                    Nebula v0.8.2 · 2 dk önce
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="absolute right-2 top-[22%] hidden w-[190px] rounded-2xl border border-[var(--kal-border)] bg-[var(--kal-surface-strong)] p-3 shadow-[0_20px_55px_rgba(0,0,0,0.3)] backdrop-blur-2xl sm:block">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-500 text-[10px] font-bold text-white">
            EK
          </span>
          <div className="min-w-0">
            <span className="block truncate text-xs font-semibold text-[var(--kal-text)]">
              Ece Kaya
            </span>
            <span className="mt-0.5 flex items-center gap-1.5 text-[9px] text-emerald-400">
              <span className="hero-live-dot h-1.5 w-1.5 rounded-full bg-emerald-400" />
              Çevrimiçi
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
