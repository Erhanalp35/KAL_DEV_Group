"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { ArrowUpRight, LogOut, X } from "lucide-react";
import KalDevLogo from "@/components/brand/KalDevLogo";
import { APP_NAVIGATION_ITEMS } from "./navigation";
import type { AppUser } from "./types";
import UserAvatar, { getUserDisplayName } from "./UserAvatar";
import PreferenceControls from "@/components/preferences/PreferenceControls";

type AppSidebarProps = {
  user: AppUser;
  variant: "desktop" | "mobile";
  isOpen?: boolean;
  onClose?: () => void;
};

const NAVIGATION_SECTIONS = [
  { id: "production", label: "Üretim" },
  { id: "community", label: "Topluluk" },
  { id: "management", label: "Yönetim" },
  { id: "account", label: "Hesap" },
] as const;

export default function AppSidebar({
  user,
  variant,
  isOpen = false,
  onClose,
}: AppSidebarProps) {
  const pathname = usePathname();
  const [isSigningOut, setIsSigningOut] = useState(false);
  const isDesktop = variant === "desktop";
  const interactiveTabIndex = isDesktop || isOpen ? 0 : -1;
  const displayName = getUserDisplayName(user);
  const visibleItems = APP_NAVIGATION_ITEMS.filter(
    (item) =>
      !item.moderatorOnly ||
      user.platformRole === "MODERATOR" ||
      user.platformRole === "ADMIN",
  );

  const handleSignOut = async () => {
    setIsSigningOut(true);
    await signOut({ redirectTo: "/" });
  };

  return (
    <aside
      id={isDesktop ? undefined : "app-mobile-sidebar"}
      aria-label="Uygulama menüsü"
      aria-hidden={!isDesktop && !isOpen}
      className={`fixed inset-y-0 left-0 z-50 flex w-[292px] flex-col overflow-hidden border-r border-white/[0.065] bg-[var(--app-sidebar)] shadow-[28px_0_80px_rgba(0,0,0,0.32)] backdrop-blur-2xl ${
        isDesktop
          ? "hidden lg:flex"
          : `transition-transform duration-[180ms] ease-out lg:hidden motion-reduce:transition-none ${
              isOpen ? "translate-x-0" : "-translate-x-full"
            }`
      }`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-52 bg-[radial-gradient(circle_at_16%_0%,rgba(124,58,237,0.16),transparent_62%)]"
      />

      <div className="relative flex h-[88px] shrink-0 items-center justify-between px-5">
        <Link
          href="/"
          tabIndex={interactiveTabIndex}
          onClick={onClose}
          className="group flex min-w-0 items-center gap-3 rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/70"
        >
          <KalDevLogo className="h-11 w-11 shrink-0 rounded-[15px] border border-violet-300/15 shadow-[0_10px_30px_rgba(124,58,237,0.24)] transition-transform duration-[180ms] ease-out group-hover:rotate-2 group-hover:scale-[1.025] motion-reduce:transform-none" />
          <span className="min-w-0">
            <span className="flex items-center gap-2">
              <span className="truncate text-[15px] font-bold tracking-[0.075em] text-white">
                KAL DEV
              </span>
              <ArrowUpRight
                aria-hidden="true"
                size={12}
                className="text-zinc-600 transition-[color,transform] duration-[180ms] group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-violet-300 motion-reduce:transform-none"
              />
            </span>
            <span className="mt-1 block truncate text-[9px] font-bold uppercase tracking-[0.16em] text-violet-400/90">
              Oyun geliştirme merkezi
            </span>
          </span>
        </Link>

        {!isDesktop ? (
          <button
            type="button"
            tabIndex={interactiveTabIndex}
            onClick={onClose}
            aria-label="Yan menüyü kapat"
            className="flex h-10 w-10 items-center justify-center rounded-[13px] border border-white/[0.07] bg-white/[0.035] text-zinc-400 transition-[border-color,background-color,color] duration-[180ms] hover:border-white/[0.12] hover:bg-white/[0.07] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/70"
          >
            <X aria-hidden="true" size={19} />
          </button>
        ) : null}
      </div>

      <nav
        aria-label="Ana uygulama navigasyonu"
        className="relative min-h-0 flex-1 overflow-y-auto px-3 pb-5 pt-1 [scrollbar-color:rgba(255,255,255,.1)_transparent] [scrollbar-width:thin]"
      >
        {NAVIGATION_SECTIONS.map((section) => {
          const sectionItems = visibleItems.filter(
            (item) => item.section === section.id,
          );

          if (!sectionItems.length) {
            return null;
          }

          return (
            <div key={section.id} className="mt-4 first:mt-2">
              <p className="mb-1.5 px-3 text-[9px] font-bold uppercase tracking-[0.18em] text-zinc-600">
                {section.label}
              </p>
              <div className="space-y-0.5">
                {sectionItems.map((item) => {
                  const Icon = item.icon;
                  const isActive =
                    pathname === item.href ||
                    (item.href !== "/app" &&
                      pathname.startsWith(`${item.href}/`)) ||
                    (item.href === "/app/ekip-bul" &&
                      pathname.startsWith("/app/basvurularim"));

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      prefetch
                      tabIndex={interactiveTabIndex}
                      onClick={onClose}
                      aria-current={isActive ? "page" : undefined}
                      className={`group relative flex h-[46px] items-center gap-3 overflow-hidden rounded-[14px] border px-2.5 text-[13px] font-medium transition-[border-color,background-color,color,transform,box-shadow] duration-[180ms] ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-violet-500/65 motion-reduce:transform-none ${
                        isActive
                          ? "border-violet-400/[0.16] bg-violet-500/[0.105] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.035),0_8px_24px_rgba(0,0,0,0.12)]"
                          : "border-transparent text-zinc-400 hover:translate-x-0.5 hover:border-white/[0.055] hover:bg-white/[0.035] hover:text-zinc-100"
                      }`}
                    >
                      {isActive ? (
                        <span className="absolute inset-y-2 left-0 w-[2px] rounded-r-full bg-violet-400 shadow-[0_0_12px_rgba(167,139,250,0.65)]" />
                      ) : null}
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] border transition-[border-color,background-color,color] duration-[180ms] ${
                          isActive
                            ? "border-violet-300/[0.13] bg-violet-500/[0.14] text-violet-300"
                            : "border-white/[0.045] bg-white/[0.025] text-zinc-500 group-hover:border-white/[0.08] group-hover:text-zinc-300"
                        }`}
                      >
                        <Icon aria-hidden="true" size={16} strokeWidth={1.8} />
                      </span>
                      <span className="truncate">{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>

      <div className="relative shrink-0 p-3 pt-2">
        <div className="rounded-[20px] border border-white/[0.07] bg-white/[0.032] p-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.025)]">
          <Link
            href="/app/profil"
            prefetch
            tabIndex={interactiveTabIndex}
            onClick={onClose}
            className="group flex min-w-0 items-center gap-3 rounded-[14px] p-2 transition-colors duration-[180ms] hover:bg-white/[0.045] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/65"
          >
            <UserAvatar user={user} />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold text-zinc-100">
                {displayName}
              </span>
              <span className="mt-0.5 block truncate text-[11px] font-medium text-zinc-500">
                {user.kalCode}
              </span>
            </span>
            <span
              aria-hidden="true"
              className="h-2 w-2 shrink-0 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.4)]"
            />
          </Link>
          <PreferenceControls
            compact
            className="mt-1 border-t border-white/[0.055] px-1 pt-2"
          />
          <button
            type="button"
            tabIndex={interactiveTabIndex}
            disabled={isSigningOut}
            onClick={handleSignOut}
            className="mt-0.5 flex h-9 w-full items-center gap-2.5 rounded-[12px] px-3 text-[11px] font-medium text-zinc-500 transition-colors duration-[180ms] hover:bg-rose-500/[0.075] hover:text-rose-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400/55 disabled:cursor-wait disabled:opacity-60"
          >
            <LogOut aria-hidden="true" size={16} />
            {isSigningOut ? "Çıkış yapılıyor..." : "Çıkış Yap"}
          </button>
        </div>
      </div>
    </aside>
  );
}
