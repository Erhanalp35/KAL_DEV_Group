"use client";

import { useEffect, useRef, useState } from "react";
import { Search } from "lucide-react";
import CommandPalette from "./CommandPalette";
import MobileNavigation from "./MobileNavigation";
import NavbarActions, { type NavbarUser } from "./NavbarActions";
import NavbarBrand from "./NavbarBrand";
import NavigationDock from "./NavigationDock";

const SCROLL_ACTIVATION_OFFSET = 24;
const MOBILE_VIEWPORT_QUERY = "(min-width: 768px)";
const THEME_STORAGE_KEY = "kaldev-theme";

type Theme = "dark" | "light";

function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme;
}

function getStoredTheme(): Theme | null {
  try {
    const storedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
    return storedTheme === "dark" || storedTheme === "light"
      ? storedTheme
      : null;
  } catch {
    return null;
  }
}

function storeTheme(theme: Theme) {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // The selected theme still applies for the current session.
  }
}

function AmbientLights() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 -top-8 -z-10 h-[160px] overflow-hidden [mask-image:linear-gradient(to_bottom,black_0%,black_62%,transparent_100%)]"
    >
      <span className="absolute -left-24 -top-14 h-44 w-[420px] rounded-full bg-[radial-gradient(circle,rgba(124,58,237,0.23)_0%,rgba(124,58,237,0)_70%)] blur-2xl" />
      <span className="absolute left-1/2 -top-20 h-40 w-[460px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(192,38,211,0.09)_0%,rgba(192,38,211,0)_72%)] blur-3xl" />
      <span className="absolute -right-24 -top-14 h-44 w-[420px] rounded-full bg-[radial-gradient(circle,rgba(37,99,235,0.14)_0%,rgba(37,99,235,0)_72%)] blur-2xl" />
    </div>
  );
}

function CommandSearchTrigger({
  isOpen,
  onOpen,
}: {
  isOpen: boolean;
  onOpen: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label="Komut aramasını aç"
      aria-haspopup="dialog"
      aria-expanded={isOpen}
      className="group hidden h-[50px] w-full max-w-[540px] min-w-0 items-center gap-3 justify-self-center rounded-2xl border border-[var(--kal-border)] bg-[var(--kal-control)] px-4 text-left shadow-[inset_0_1px_0_rgba(255,255,255,0.035)] transition-[transform,color,background-color,border-color,box-shadow] duration-200 ease-out hover:-translate-y-px hover:border-violet-500/35 hover:bg-[var(--kal-control-hover)] hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/65 min-[768px]:flex motion-reduce:transform-none motion-reduce:transition-none"
    >
      <Search
        aria-hidden="true"
        size={18}
        className="shrink-0 text-[var(--kal-muted)] transition-colors duration-200 group-hover:text-violet-400"
      />
      <span className="min-w-0 flex-1 truncate text-sm font-medium text-[var(--kal-muted)] transition-colors duration-200 group-hover:text-[var(--kal-text)]">
        Tamamlanmış oyun veya tasarım ara
      </span>
      <span className="hidden shrink-0 items-center gap-1 rounded-lg border border-[var(--kal-border)] bg-[var(--kal-key)] px-2 py-1 font-mono text-[10px] font-semibold text-[var(--kal-muted)] min-[1250px]:flex">
        Ctrl K
      </span>
    </button>
  );
}

export default function NavbarClient({ user }: { user: NavbarUser | null }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [theme, setTheme] = useState<Theme>("dark");
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const storedTheme = getStoredTheme();
    const preferredTheme: Theme = window.matchMedia(
      "(prefers-color-scheme: light)",
    ).matches
      ? "light"
      : "dark";
    const initialTheme =
      storedTheme === "dark" || storedTheme === "light"
        ? storedTheme
        : preferredTheme;

    applyTheme(initialTheme);
    const themeSyncFrame = window.requestAnimationFrame(() => {
      setTheme(initialTheme);
    });

    return () => window.cancelAnimationFrame(themeSyncFrame);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY >= SCROLL_ACTIVATION_OFFSET);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const isCommandShortcut =
        (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k";

      if (isCommandShortcut) {
        event.preventDefault();
        setIsMenuOpen(false);
        setIsCommandPaletteOpen((currentState) => !currentState);
      }

      if (event.key === "Escape") {
        setIsMenuOpen(false);
        setIsCommandPaletteOpen(false);
      }
    };

    const handlePointerDown = (event: PointerEvent) => {
      const clickedNode = event.target as Node;

      if (!headerRef.current?.contains(clickedNode)) {
        setIsMenuOpen(false);
      }
    };

    const desktopViewport = window.matchMedia(MOBILE_VIEWPORT_QUERY);
    const handleViewportChange = () => {
      if (desktopViewport.matches) {
        setIsMenuOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("pointerdown", handlePointerDown);
    desktopViewport.addEventListener("change", handleViewportChange);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("pointerdown", handlePointerDown);
      desktopViewport.removeEventListener("change", handleViewportChange);
    };
  }, []);

  const openCommandPalette = () => {
    setIsMenuOpen(false);
    setIsCommandPaletteOpen(true);
  };

  const toggleTheme = () => {
    const nextTheme: Theme = theme === "dark" ? "light" : "dark";

    applyTheme(nextTheme);
    storeTheme(nextTheme);
    setTheme(nextTheme);
  };

  return (
    <>
      <header
        ref={headerRef}
        className="kaldev-navbar fixed inset-x-0 top-0 z-50 isolate pt-[18px]"
      >
        <div className="relative mx-auto w-[calc(100%-24px)] max-w-[1440px] min-[768px]:w-[calc(100%-48px)]">
          <AmbientLights />

          <nav
            aria-label="KAL DEV komut çubuğu"
            className={`relative overflow-hidden rounded-[26px] border border-[var(--kal-border)] backdrop-blur-2xl transition-[height,background-color,box-shadow] duration-[250ms] ease-out ${
              isScrolled
                ? "h-[72px] bg-[var(--kal-surface-scrolled)] shadow-[var(--kal-shadow-scrolled)] min-[768px]:h-[78px]"
                : "h-[72px] bg-[var(--kal-surface)] shadow-[var(--kal-shadow)] min-[768px]:h-[88px]"
            } motion-reduce:transition-none`}
          >
            <span
              aria-hidden="true"
              className="absolute inset-x-7 top-0 h-px bg-[linear-gradient(90deg,rgba(124,58,237,0.08),rgba(192,38,211,0.24),rgba(59,130,246,0.1))]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-10 top-px h-8 bg-[radial-gradient(ellipse_at_top,rgba(255,255,255,0.045),transparent_70%)]"
            />

            <div className="grid h-full grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-3 min-[768px]:grid-cols-[minmax(190px,0.9fr)_minmax(190px,1.25fr)_minmax(238px,0.9fr)] min-[768px]:px-5 min-[1250px]:grid-cols-[minmax(220px,0.8fr)_minmax(280px,1.15fr)_minmax(420px,auto)] min-[1250px]:gap-5 min-[1250px]:px-7">
              <NavbarBrand isScrolled={isScrolled} />
              <CommandSearchTrigger
                isOpen={isCommandPaletteOpen}
                onOpen={openCommandPalette}
              />
              <NavbarActions
                user={user}
                theme={theme}
                isMenuOpen={isMenuOpen}
                onMenuToggle={() =>
                  setIsMenuOpen((currentState) => !currentState)
                }
                onThemeToggle={toggleTheme}
              />
            </div>
          </nav>

          <NavigationDock isScrolled={isScrolled} />

          <MobileNavigation
            user={user}
            isOpen={isMenuOpen}
            onClose={() => setIsMenuOpen(false)}
            onOpenSearch={openCommandPalette}
          />
        </div>
      </header>

      <CommandPalette
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
      />
    </>
  );
}
