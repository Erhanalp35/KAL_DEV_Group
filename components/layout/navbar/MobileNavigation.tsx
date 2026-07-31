import Link from "next/link";
import {
  Compass,
  Gamepad2,
  Info,
  Mic2,
  Palette,
  Search,
  Users,
  type LucideIcon,
} from "lucide-react";
import {
  getNavbarDisplayName,
  NavbarAvatar,
  PrimaryAction,
  type NavbarUser,
} from "./NavbarActions";
import PreferenceControls from "@/components/preferences/PreferenceControls";

type MobileNavigationProps = {
  user: NavbarUser | null;
  isOpen: boolean;
  onClose: () => void;
  onOpenSearch: () => void;
};

type MobileNavigationItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  isLive?: boolean;
};

const MOBILE_NAVIGATION_ITEMS: MobileNavigationItem[] = [
  { label: "Keşfet", href: "/", icon: Compass },
  { label: "Oyunlar", href: "/oyunlar", icon: Gamepad2 },
  { label: "Tasarımlar", href: "/tasarimlar", icon: Palette },
  { label: "Topluluk", href: "/topluluk", icon: Users },
  { label: "Sesli Odalar", href: "/sesli-odalar", icon: Mic2, isLive: true },
  { label: "Hakkımızda", href: "/#neden-kal-dev", icon: Info },
];

export default function MobileNavigation({
  user,
  isOpen,
  onClose,
  onOpenSearch,
}: MobileNavigationProps) {
  const interactiveTabIndex = isOpen ? 0 : -1;

  return (
    <div
      id="mobile-navigation"
      aria-hidden={!isOpen}
      className={`absolute inset-x-0 top-[calc(100%+10px)] max-h-[calc(100vh-110px)] overflow-y-auto rounded-[22px] border border-[var(--kal-border)] bg-[var(--kal-surface-strong)] p-2.5 shadow-[var(--kal-shadow-scrolled)] backdrop-blur-2xl transition-[opacity,transform,visibility] duration-200 ease-out min-[768px]:hidden ${
        isOpen
          ? "visible translate-y-0 opacity-100"
          : "pointer-events-none invisible -translate-y-2 opacity-0"
      } motion-reduce:transform-none`}
    >
      <button
        type="button"
        tabIndex={interactiveTabIndex}
        onClick={onOpenSearch}
        aria-label="Mobil komut aramasını aç"
        className="mb-2 flex h-12 w-full items-center gap-3 rounded-2xl border border-[var(--kal-border)] bg-[var(--kal-control)] px-3.5 text-left text-sm font-medium text-[var(--kal-muted)] transition-colors duration-200 hover:bg-[var(--kal-control-hover)] hover:text-[var(--kal-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/65"
      >
        <Search aria-hidden="true" size={18} className="text-violet-400" />
        Tamamlanmış oyun veya tasarım ara
      </button>

      <PreferenceControls
        className="mb-2 rounded-2xl border border-[var(--kal-border)] bg-[var(--kal-control)] p-1.5"
      />

      <div className="grid gap-0.5">
        {MOBILE_NAVIGATION_ITEMS.map((item) => {
          const Icon = item.icon;

          return (
            <Link
              key={item.label}
              href={item.href}
              tabIndex={interactiveTabIndex}
              onClick={onClose}
              className="flex min-h-11 items-center gap-3 rounded-[14px] px-3.5 py-2.5 text-sm font-medium text-[var(--kal-text-soft)] transition-colors duration-200 hover:bg-[var(--kal-control-hover)] hover:text-[var(--kal-text)]"
            >
              <Icon
                aria-hidden="true"
                size={17}
                className="text-[var(--kal-muted)]"
              />
              <span>{item.label}</span>
              {item.isLive ? (
                <span className="ml-auto flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2 py-1 text-[9px] font-bold tracking-[0.08em] text-emerald-500">
                  <span className="navbar-live-dot h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  CANLI
                </span>
              ) : null}
            </Link>
          );
        })}
      </div>

      <div className="my-2.5 h-px bg-[var(--kal-border)]" />

      <div className="flex flex-col gap-2">
        {user ? (
          <Link
            href="/app/profil"
            tabIndex={interactiveTabIndex}
            onClick={onClose}
            className="flex min-h-12 items-center gap-3 rounded-[15px] border border-[var(--kal-border)] bg-[var(--kal-control)] px-2.5 text-sm font-medium text-[var(--kal-text-soft)] transition-colors duration-200 hover:bg-[var(--kal-control-hover)] hover:text-[var(--kal-text)]"
          >
            <NavbarAvatar user={user} className="h-9 w-9" />
            <span className="min-w-0">
              <span className="block truncate font-semibold text-[var(--kal-text)]">
                {getNavbarDisplayName(user)}
              </span>
              <span className="block text-[11px] text-[var(--kal-muted)]">
                Profili görüntüle
              </span>
            </span>
          </Link>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            <Link
              href="/giris"
              tabIndex={interactiveTabIndex}
              onClick={onClose}
              className="flex min-h-11 items-center justify-center rounded-[15px] border border-[var(--kal-border)] bg-[var(--kal-control)] px-4 text-sm font-medium text-[var(--kal-text-soft)] transition-colors duration-200 hover:bg-[var(--kal-control-hover)] hover:text-[var(--kal-text)]"
            >
              Giriş Yap
            </Link>
            <Link
              href="/kayit"
              tabIndex={interactiveTabIndex}
              onClick={onClose}
              className="flex min-h-11 items-center justify-center rounded-[15px] border border-[var(--kal-border)] px-4 text-sm font-medium text-[var(--kal-text-soft)] transition-colors duration-200 hover:bg-[var(--kal-control-hover)] hover:text-[var(--kal-text)]"
            >
              Kayıt Ol
            </Link>
          </div>
        )}
        <PrimaryAction
          href={user ? "/app" : "/giris"}
          onClick={onClose}
          tabIndex={interactiveTabIndex}
        />
      </div>
    </div>
  );
}
