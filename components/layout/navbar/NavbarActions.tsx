import Link from "next/link";
import { Menu, Moon, Rocket, Sun, X } from "lucide-react";
import PreferenceControls from "@/components/preferences/PreferenceControls";

type Theme = "dark" | "light";

export type NavbarUser = {
  name: string | null;
  username: string;
  image: string | null;
};

type NavbarActionsProps = {
  user: NavbarUser | null;
  theme: Theme;
  isMenuOpen: boolean;
  onMenuToggle: () => void;
  onThemeToggle: () => void;
};

export function getNavbarDisplayName(user: NavbarUser) {
  return user.name?.trim() || user.username;
}

export function NavbarAvatar({
  user,
  className = "h-8 w-8",
}: {
  user: NavbarUser;
  className?: string;
}) {
  const displayName = getNavbarDisplayName(user);

  return (
    <span
      aria-hidden="true"
      style={
        user.image
          ? { backgroundImage: `url(${JSON.stringify(user.image)})` }
          : undefined
      }
      className={`flex shrink-0 items-center justify-center rounded-xl border border-violet-300/15 bg-violet-600 bg-cover bg-center text-xs font-bold text-white shadow-[0_6px_18px_rgba(124,58,237,0.2)] ${className}`}
    >
      {user.image
        ? null
        : displayName.charAt(0).toLocaleUpperCase("tr-TR") || "K"}
    </span>
  );
}

export function PrimaryAction({
  href = "/giris",
  onClick,
  tabIndex,
}: {
  href?: string;
  onClick?: () => void;
  tabIndex?: number;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      tabIndex={tabIndex}
      className="navbar-cta-shine group relative flex h-[50px] min-w-[182px] items-center justify-center gap-[9px] overflow-hidden whitespace-nowrap rounded-2xl bg-[#7C3AED] px-5 text-sm font-semibold text-white shadow-[0_9px_26px_rgba(124,58,237,0.22)] transition-[transform,background-color,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:bg-[#8B5CF6] hover:shadow-[0_13px_32px_rgba(124,58,237,0.34)] active:translate-y-px active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/70 motion-reduce:transform-none motion-reduce:transition-none"
    >
      <Rocket
        aria-hidden="true"
        size={17}
        className="relative z-10 transition-transform duration-200 ease-out group-hover:translate-x-0.5 motion-reduce:transform-none"
      />
      <span className="relative z-10">KAL DEV&apos;i Aç</span>
    </Link>
  );
}

export default function NavbarActions({
  user,
  theme,
  isMenuOpen,
  onMenuToggle,
  onThemeToggle,
}: NavbarActionsProps) {
  const isLightTheme = theme === "light";

  return (
    <div className="flex shrink-0 items-center justify-self-end gap-2.5 min-[1250px]:gap-3">
      <PreferenceControls
        compact
        showTheme={false}
        className="hidden min-[1050px]:flex"
      />
      <button
        type="button"
        onClick={onThemeToggle}
        aria-label={isLightTheme ? "Koyu temaya geç" : "Açık temaya geç"}
        aria-pressed={isLightTheme}
        className="group flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-[15px] border border-[var(--kal-border)] bg-[var(--kal-control)] text-[var(--kal-muted)] transition-[color,background-color,border-color] duration-200 ease-out hover:border-violet-500/25 hover:bg-[var(--kal-control-hover)] hover:text-[var(--kal-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/65"
      >
        {isLightTheme ? (
          <Sun
            aria-hidden="true"
            size={19}
            className="animate-[kaldev-theme-icon_220ms_ease-out] motion-reduce:animate-none"
          />
        ) : (
          <Moon
            aria-hidden="true"
            size={19}
            className="animate-[kaldev-theme-icon_220ms_ease-out] motion-reduce:animate-none"
          />
        )}
      </button>

      {user ? (
        <Link
          href="/app/profil"
          aria-label={`${getNavbarDisplayName(user)} profilini aç`}
          className="group hidden h-[46px] max-w-[142px] items-center gap-2 rounded-[15px] border border-[var(--kal-border)] bg-[var(--kal-control)] py-1.5 pl-1.5 pr-3 text-[var(--kal-text-soft)] transition-[transform,color,background-color,border-color] duration-200 ease-out hover:-translate-y-px hover:border-violet-500/25 hover:bg-[var(--kal-control-hover)] hover:text-[var(--kal-text)] min-[1250px]:inline-flex motion-reduce:transform-none"
        >
          <NavbarAvatar user={user} />
          <span className="min-w-0 truncate text-xs font-semibold">
            {getNavbarDisplayName(user)}
          </span>
        </Link>
      ) : (
        <>
          <Link
            href="/giris"
            className="hidden h-[46px] items-center justify-center whitespace-nowrap rounded-[15px] border border-[var(--kal-border)] bg-[var(--kal-control)] px-3.5 text-sm font-medium text-[var(--kal-text-soft)] transition-[transform,color,background-color,border-color] duration-200 ease-out hover:-translate-y-px hover:bg-[var(--kal-control-hover)] hover:text-[var(--kal-text)] min-[1250px]:inline-flex motion-reduce:transform-none"
          >
            Giriş Yap
          </Link>
          <Link
            href="/kayit"
            className="hidden h-[46px] items-center justify-center whitespace-nowrap rounded-[15px] px-3 text-sm font-medium text-[var(--kal-text-soft)] transition-[transform,color] duration-200 ease-out hover:-translate-y-px hover:text-[var(--kal-text)] min-[1250px]:inline-flex motion-reduce:transform-none"
          >
            Kayıt Ol
          </Link>
        </>
      )}

      <div className="hidden min-[768px]:block">
        <PrimaryAction href={user ? "/app" : "/giris"} />
      </div>

      <button
        type="button"
        onClick={onMenuToggle}
        aria-label={isMenuOpen ? "Mobil menüyü kapat" : "Mobil menüyü aç"}
        aria-expanded={isMenuOpen}
        aria-controls="mobile-navigation"
        className="flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-[15px] border border-[var(--kal-border)] bg-[var(--kal-control)] text-[var(--kal-text-soft)] transition-colors duration-200 ease-out hover:bg-[var(--kal-control-hover)] hover:text-[var(--kal-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/65 min-[768px]:hidden"
      >
        {isMenuOpen ? (
          <X aria-hidden="true" size={21} />
        ) : (
          <Menu aria-hidden="true" size={21} />
        )}
      </button>
    </div>
  );
}
