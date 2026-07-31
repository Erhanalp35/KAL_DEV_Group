"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  Bell,
  ChevronDown,
  LogOut,
  Menu,
  Search,
  Settings,
  UserRound,
} from "lucide-react";
import { getAppPageTitle } from "./navigation";
import type { AppUser } from "./types";
import UserAvatar, { getUserDisplayName } from "./UserAvatar";
import CommandPalette from "@/components/layout/navbar/CommandPalette";

type AppTopbarProps = {
  user: AppUser;
  unreadNotificationCount: number;
  isSidebarOpen: boolean;
  onSidebarToggle: () => void;
};

export default function AppTopbar({
  user,
  unreadNotificationCount,
  isSidebarOpen,
  onSidebarToggle,
}: AppTopbarProps) {
  const pathname = usePathname();
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const profileMenuRef = useRef<HTMLDivElement>(null);
  const pageTitle = getAppPageTitle(pathname);
  const displayName = getUserDisplayName(user);
  const isNotificationsPage = pathname.startsWith("/app/bildirimler");

  useEffect(() => {
    const handlePointerDown = (event: PointerEvent) => {
      if (!profileMenuRef.current?.contains(event.target as Node)) {
        setIsProfileOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsProfileOpen(false);
        setIsSearchOpen(false);
      }

      if (
        event.key.toLocaleLowerCase("tr-TR") === "k" &&
        (event.ctrlKey || event.metaKey)
      ) {
        event.preventDefault();
        setIsSearchOpen(true);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const handleSignOut = async () => {
    setIsSigningOut(true);
    await signOut({ redirectTo: "/" });
  };

  return (
    <header className="sticky top-0 z-30 border-b border-white/[0.055] bg-[var(--app-topbar)] shadow-[0_14px_42px_rgba(0,0,0,0.12)] backdrop-blur-2xl">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-8 bottom-0 h-px bg-white/[0.025]"
      />
      <div className="relative flex h-[76px] items-center gap-3 px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={onSidebarToggle}
          aria-label={isSidebarOpen ? "Yan menüyü kapat" : "Yan menüyü aç"}
          aria-expanded={isSidebarOpen}
          aria-controls="app-mobile-sidebar"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] border border-white/[0.075] bg-white/[0.035] text-zinc-400 transition-[border-color,background-color,color] duration-[180ms] hover:border-white/[0.12] hover:bg-white/[0.07] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/70 lg:hidden"
        >
          <Menu aria-hidden="true" size={20} />
        </button>

        <div className="min-w-0">
          <p className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.16em] text-zinc-600">
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-violet-400 shadow-[0_0_9px_rgba(167,139,250,0.45)]"
            />
            Çalışma alanı
          </p>
          <h1 className="mt-0.5 truncate text-base font-semibold tracking-[-0.025em] text-zinc-100 sm:text-[17px]">
            {pageTitle}
          </h1>
        </div>

        <div className="ml-auto flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setIsSearchOpen(true)}
            aria-label="KAL DEV içinde ara"
            title="Tamamlanan oyun veya tasarım ara"
            className="group flex h-11 w-11 items-center justify-center gap-2 rounded-[14px] border border-white/[0.07] bg-white/[0.03] text-zinc-500 shadow-[inset_0_1px_0_rgba(255,255,255,0.025)] transition-[width,color,background-color,border-color,transform] duration-[180ms] ease-out hover:-translate-y-px hover:border-violet-400/[0.22] hover:bg-white/[0.055] hover:text-zinc-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/70 motion-reduce:transform-none sm:w-[240px] sm:justify-start sm:px-3.5 min-[1200px]:w-[280px]"
          >
            <Search aria-hidden="true" size={18} className="shrink-0" />
            <span className="hidden min-w-0 flex-1 truncate text-left text-sm sm:inline">
              Oyun veya tasarım ara
            </span>
            <span className="hidden rounded-[7px] border border-white/[0.07] bg-black/20 px-1.5 py-1 text-[9px] font-semibold text-zinc-600 min-[1100px]:inline">
              Ctrl K
            </span>
          </button>

          <Link
            href="/app/bildirimler"
            prefetch
            aria-label="Bildirimleri görüntüle"
            aria-current={isNotificationsPage ? "page" : undefined}
            className={`relative flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] border transition-[border-color,background-color,color,transform] duration-[180ms] hover:-translate-y-px focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/70 motion-reduce:transform-none ${
              isNotificationsPage
                ? "border-violet-400/[0.2] bg-violet-500/[0.11] text-violet-200"
                : "border-white/[0.07] bg-white/[0.03] text-zinc-500 hover:border-white/[0.12] hover:bg-white/[0.065] hover:text-white"
            }`}
          >
            <Bell aria-hidden="true" size={18} />
            {unreadNotificationCount > 0 ? (
              <span className="absolute right-1.5 top-1.5 flex min-h-4 min-w-4 items-center justify-center rounded-full bg-violet-500 px-1 text-[9px] font-bold leading-none text-white shadow-[0_0_12px_rgba(139,92,246,.5)]">
                {unreadNotificationCount > 99 ? "99+" : unreadNotificationCount}
              </span>
            ) : null}
          </Link>

          <div ref={profileMenuRef} className="relative">
            <button
              type="button"
              onClick={() => setIsProfileOpen((current) => !current)}
              aria-label="Profil menüsünü aç"
              aria-haspopup="menu"
              aria-expanded={isProfileOpen}
              className="flex h-11 items-center gap-2 rounded-[14px] border border-white/[0.07] bg-white/[0.03] p-1.5 pr-2 text-zinc-300 transition-[border-color,background-color,color,transform] duration-[180ms] hover:-translate-y-px hover:border-white/[0.12] hover:bg-white/[0.065] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/70 motion-reduce:transform-none sm:pr-3"
            >
              <UserAvatar
                user={user}
                className="h-8 w-8 rounded-[10px]"
              />
              <span className="hidden max-w-28 truncate text-xs font-semibold min-[760px]:block">
                {displayName}
              </span>
              <ChevronDown
                aria-hidden="true"
                size={15}
                className={`hidden transition-transform duration-[180ms] min-[760px]:block ${
                  isProfileOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            <div
              role="menu"
              aria-hidden={!isProfileOpen}
              className={`absolute right-0 top-[calc(100%+10px)] w-[260px] origin-top-right rounded-[20px] border border-white/[0.085] bg-[#101119]/[0.97] p-2.5 shadow-[0_24px_70px_rgba(0,0,0,0.46)] backdrop-blur-2xl transition-[opacity,transform,visibility] duration-[180ms] ease-out ${
                isProfileOpen
                  ? "visible translate-y-0 opacity-100"
                  : "pointer-events-none invisible -translate-y-1.5 opacity-0"
              } motion-reduce:transform-none motion-reduce:transition-none`}
            >
              <div className="flex items-center gap-3 border-b border-white/[0.06] px-2 pb-3 pt-1.5">
                <UserAvatar user={user} className="h-9 w-9 rounded-xl" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-zinc-100">
                    {displayName}
                  </p>
                  <p className="mt-0.5 truncate text-[10px] font-medium text-zinc-500">
                    {user.kalCode}
                  </p>
                </div>
              </div>
              <div className="mt-1.5 space-y-1">
                <Link
                  href="/app/profil"
                  prefetch
                  role="menuitem"
                  tabIndex={isProfileOpen ? 0 : -1}
                  onClick={() => setIsProfileOpen(false)}
                  className="flex h-10 items-center gap-2.5 rounded-xl px-2.5 text-xs font-medium text-zinc-400 transition-colors duration-[180ms] hover:bg-white/[0.055] hover:text-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-violet-500/65"
                >
                  <UserRound aria-hidden="true" size={16} />
                  Profil
                </Link>
                <Link
                  href="/app/ayarlar"
                  prefetch
                  role="menuitem"
                  tabIndex={isProfileOpen ? 0 : -1}
                  onClick={() => setIsProfileOpen(false)}
                  className="flex h-10 items-center gap-2.5 rounded-xl px-2.5 text-xs font-medium text-zinc-400 transition-colors duration-[180ms] hover:bg-white/[0.055] hover:text-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-violet-500/65"
                >
                  <Settings aria-hidden="true" size={16} />
                  Ayarlar
                </Link>
                <button
                  type="button"
                  role="menuitem"
                  tabIndex={isProfileOpen ? 0 : -1}
                  disabled={isSigningOut}
                  onClick={handleSignOut}
                  className="flex h-10 w-full items-center gap-2.5 rounded-xl px-2.5 text-left text-xs font-medium text-zinc-400 transition-colors duration-[180ms] hover:bg-rose-500/[0.08] hover:text-rose-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-rose-400/55 disabled:cursor-wait disabled:opacity-60"
                >
                  <LogOut aria-hidden="true" size={16} />
                  {isSigningOut ? "Çıkış yapılıyor..." : "Çıkış Yap"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
      <CommandPalette
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        showQuickAccess={false}
      />
    </header>
  );
}
