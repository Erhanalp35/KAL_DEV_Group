import {
  ArrowRight,
  BadgeCheck,
  BriefcaseBusiness,
  Gamepad2,
  Mic2,
  Users,
} from "lucide-react";

const TEAM_MEMBERS = [
  { initials: "AY", color: "#7C3AED" },
  { initials: "SD", color: "#2563EB" },
  { initials: "MK", color: "#DB2777" },
] as const;

const PROJECT_TAGS = ["Co-op", "Unity", "Sci-Fi"] as const;
const PROFILE_ROLES = [
  "Gameplay Developer",
  "UI Designer",
  "3D Artist",
] as const;

function CardIcon({
  children,
  colorClassName,
}: {
  children: React.ReactNode;
  colorClassName: string;
}) {
  return (
    <span
      className={`why-card-icon flex h-11 w-11 items-center justify-center rounded-2xl ${colorClassName}`}
    >
      {children}
    </span>
  );
}

function ProjectCard() {
  return (
    <article
      className="why-feature-card why-product-card group"
      style={{ "--why-delay": "80ms" } as React.CSSProperties}
    >
      <div className="flex items-start justify-between gap-4">
        <CardIcon colorClassName="bg-violet-500/10 text-violet-400">
          <Gamepad2 aria-hidden="true" size={20} />
        </CardIcon>
        <span className="rounded-full border border-[var(--kal-border)] bg-[var(--kal-control)] px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.1em] text-[var(--kal-muted)]">
          Proje
        </span>
      </div>

      <h3 className="mt-6 text-xl font-bold text-[var(--kal-text)]">
        Projeni Paylaş
      </h3>
      <p className="mt-2 text-sm leading-6 text-[var(--kal-muted)]">
        Oyunlarını, tasarımlarını ve geliştirme sürecini toplulukla paylaş.
      </p>

      <div className="mt-6 overflow-hidden rounded-[18px] border border-[var(--kal-border)] bg-[#0b0c12]/80 p-3.5">
        <div className="relative h-20 overflow-hidden rounded-[13px] bg-violet-500/[0.09]">
          <span className="absolute -right-8 -top-10 h-28 w-28 rounded-full bg-violet-500/20 blur-3xl" />
          <span className="absolute left-5 top-5 h-10 w-10 rotate-45 rounded-xl border border-violet-300/20 bg-violet-500/15" />
          <Gamepad2
            aria-hidden="true"
            size={20}
            className="absolute bottom-3 right-3 text-violet-300"
          />
        </div>
        <div className="mt-3 flex items-center justify-between gap-3">
          <div>
            <span className="block text-xs font-semibold text-white">
              Project Nebula
            </span>
            <span className="mt-1 block text-[10px] text-zinc-500">
              Prototype Sprint
            </span>
          </div>
          <span className="text-xs font-semibold text-violet-300">72%</span>
        </div>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
          <span className="why-project-progress block h-full w-[72%] origin-left rounded-full bg-violet-500" />
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {PROJECT_TAGS.map((tag) => (
            <span
              key={tag}
              className="rounded-md bg-white/[0.045] px-2 py-1 text-[9px] font-medium text-zinc-400"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>
    </article>
  );
}

function TeamCard() {
  return (
    <article
      className="why-feature-card why-product-card group"
      style={{ "--why-delay": "145ms" } as React.CSSProperties}
    >
      <CardIcon colorClassName="bg-blue-500/10 text-blue-400">
        <Users aria-hidden="true" size={20} />
      </CardIcon>

      <h3 className="mt-6 text-xl font-bold text-[var(--kal-text)]">
        Doğru Ekibi Bul
      </h3>
      <p className="mt-2 text-sm leading-6 text-[var(--kal-muted)]">
        Yazılımcı, tasarımcı, ses sanatçısı ve geliştiricilerle ekip kur.
      </p>

      <div className="mt-6 rounded-[18px] border border-[var(--kal-border)] bg-[var(--kal-control)] p-4">
        <div className="flex -space-x-2">
          {TEAM_MEMBERS.map((member, index) => (
            <span
              key={member.initials}
              className="why-team-avatar flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#11131b] text-[9px] font-bold text-white"
              style={{
                backgroundColor: member.color,
                animationDelay: `${420 + index * 70}ms`,
              }}
            >
              {member.initials}
            </span>
          ))}
          <span className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#11131b] bg-white/[0.07] text-[10px] font-bold text-zinc-400">
            +4
          </span>
        </div>

        <div className="mt-4 space-y-2">
          {["Unity Developer", "3D Artist", "Sound Designer"].map((role) => (
            <div
              key={role}
              className="flex items-center justify-between gap-3 rounded-xl bg-white/[0.035] px-3 py-2"
            >
              <span className="truncate text-[10px] font-medium text-zinc-300">
                {role}
              </span>
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
            </div>
          ))}
        </div>

        <button
          type="button"
          className="mt-3 flex h-9 w-full items-center justify-center rounded-xl border border-blue-400/15 bg-blue-500/[0.08] text-[11px] font-semibold text-blue-300 transition-colors duration-200 hover:bg-blue-500/[0.13] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/50"
        >
          Başvur
        </button>
      </div>
    </article>
  );
}

function VoiceRoomCard() {
  return (
    <article
      className="why-feature-card why-feature-card-highlight why-product-card group"
      style={{ "--why-delay": "210ms" } as React.CSSProperties}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 -top-20 h-52 w-52 rounded-full bg-violet-600/15 blur-[70px] transition-transform duration-500 ease-out group-hover:translate-y-1"
      />

      <div className="relative z-10 flex items-start justify-between gap-4">
        <CardIcon colorClassName="bg-emerald-500/10 text-emerald-400">
          <Mic2 aria-hidden="true" size={20} />
        </CardIcon>
        <span className="flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-1.5 text-[9px] font-bold tracking-[0.1em] text-emerald-400">
          <span className="why-live-dot h-1.5 w-1.5 rounded-full bg-emerald-400" />
          CANLI
        </span>
      </div>

      <div className="relative z-10">
        <h3 className="mt-6 text-xl font-bold text-[var(--kal-text)]">
          Sesli Odalarda Birlikte Çalış
        </h3>
        <p className="mt-2 text-sm leading-6 text-[var(--kal-muted)]">
          Geçici, herkese açık, şifreli veya davetli odalarda birlikte üret.
        </p>

        <div className="mt-6 rounded-[20px] border border-emerald-400/10 bg-[#0b0c12]/80 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.035)]">
          <div className="flex items-center justify-between gap-3">
            <div>
              <span className="block text-sm font-semibold text-white">
                Gece Kodlama
              </span>
              <span className="mt-1 block text-[10px] text-zinc-500">
                3/8 kişi · Herkese açık
              </span>
            </div>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400">
              <Mic2 aria-hidden="true" size={16} />
            </span>
          </div>

          <div className="mt-5 flex items-center justify-between gap-4">
            <div className="flex -space-x-2">
              {TEAM_MEMBERS.map((member) => (
                <span
                  key={member.initials}
                  className="why-room-avatar flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#101118] text-[9px] font-bold text-white transition-transform duration-200 ease-out group-hover:-translate-y-0.5"
                  style={{ backgroundColor: member.color }}
                >
                  {member.initials}
                </span>
              ))}
            </div>
            <button
              type="button"
              className="group/join flex h-10 items-center justify-center gap-2 rounded-xl bg-[#7C3AED] px-4 text-[11px] font-semibold text-white transition-[transform,background-color] duration-200 ease-out hover:-translate-y-px hover:bg-[#8B5CF6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400/60"
            >
              Katıl
              <ArrowRight
                aria-hidden="true"
                size={14}
                className="transition-transform duration-200 group-hover/join:translate-x-0.5"
              />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

function PortfolioCard() {
  return (
    <article
      className="why-feature-card why-product-card group"
      style={{ "--why-delay": "275ms" } as React.CSSProperties}
    >
      <CardIcon colorClassName="bg-fuchsia-500/10 text-fuchsia-400">
        <BriefcaseBusiness aria-hidden="true" size={20} />
      </CardIcon>

      <h3 className="mt-6 text-xl font-bold text-[var(--kal-text)]">
        Portföyünü Oluştur
      </h3>
      <p className="mt-2 text-sm leading-6 text-[var(--kal-muted)]">
        Projelerdeki katkılarını rollerinle birlikte profilinde sergile.
      </p>

      <div className="mt-6 rounded-[18px] border border-[var(--kal-border)] bg-[var(--kal-control)] p-4">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-fuchsia-500/15 text-xs font-bold text-fuchsia-300">
            ER
          </span>
          <div>
            <span className="flex items-center gap-1.5 text-sm font-semibold text-[var(--kal-text)]">
              Erhan
              <BadgeCheck
                aria-label="Doğrulanmış profil"
                size={14}
                className="text-violet-400"
              />
            </span>
            <span className="mt-1 block text-[10px] text-[var(--kal-muted)]">
              Oyun geliştirici
            </span>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {PROFILE_ROLES.map((role) => (
            <span
              key={role}
              className="why-role-badge rounded-lg border border-fuchsia-400/10 bg-fuchsia-500/[0.07] px-2 py-1.5 text-[9px] font-medium text-fuchsia-300"
            >
              {role}
            </span>
          ))}
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2">
          {["Nebula", "Echo Valley"].map((project) => (
            <div
              key={project}
              className="rounded-xl border border-[var(--kal-border)] bg-white/[0.03] p-2.5"
            >
              <span className="mb-2 block h-8 rounded-lg bg-violet-500/10" />
              <span className="block truncate text-[9px] font-medium text-zinc-400">
                {project}
              </span>
            </div>
          ))}
        </div>
      </div>
    </article>
  );
}

export default function WhyKalDevCards() {
  return (
    <div className="grid min-w-0 gap-3 min-[768px]:grid-cols-[1.04fr_0.96fr] min-[768px]:gap-4">
      <ProjectCard />
      <TeamCard />
      <VoiceRoomCard />
      <PortfolioCard />
    </div>
  );
}
