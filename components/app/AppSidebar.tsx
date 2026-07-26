"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { Code2, LogOut, X } from "lucide-react";
import { APP_NAVIGATION_ITEMS } from "./navigation";
import type { AppUser } from "./types";
import UserAvatar, { getUserDisplayName } from "./UserAvatar";

type AppSidebarProps = {
  user: AppUser;
  variant: "desktop" | "mobile";
  isOpen?: boolean;
  onClose?: () => void;
};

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

  const handleSignOut = async () => {
    setIsSigningOut(true);
    await signOut({ redirectTo: "/" });
  };

  return (
    <aside
      id={isDesktop ? undefined : "app-mobile-sidebar"}
      aria-label="Uygulama menüsü"
      aria-hidden={!isDesktop && !isOpen}
      className={`fixed inset-y-0 left-0 z-50 flex w-[280px] flex-col border-r border-white/[0.07] bg-[#0d0e14]/95 shadow-[24px_0_70px_rgba(0,0,0,0.28)] backdrop-blur-2xl ${
        isDesktop
          ? "hidden lg:flex"
          : `transition-transform duration-200 ease-out lg:hidden motion-reduce:transition-none ${
              isOpen ? "translate-x-0" : "-translate-x-full"
            }`
      }`}
    >
      <div className="flex h-[82px] shrink-0 items-center justify-between border-b border-white/[0.06] px-5">
        <Link
          href="/"
          tabIndex={interactiveTabIndex}
          onClick={onClose}
          className="group flex items-center gap-3 rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/70"
        >
          <span className="relative flex h-11 w-11 items-center justify-center rounded-[15px] border border-violet-300/15 bg-violet-600 text-lg font-black text-white shadow-[0_10px_28px_rgba(124,58,237,0.28)] transition-transform duration-200 ease-out group-hover:rotate-2 group-hover:scale-[1.03] motion-reduce:transform-none">
            K
            <Code2
              aria-hidden="true"
              size={9}
              className="absolute bottom-1.5 right-1.5 text-violet-200"
            />
          </span>
          <span>
            <span className="block text-[15px] font-bold tracking-[0.08em] text-white">
              KAL DEV
            </span>
            <span className="mt-0.5 block text-[10px] font-semibold uppercase tracking-[0.12em] text-violet-400">
              Çalışma Alanı
            </span>
          </span>
        </Link>

        {!isDesktop ? (
          <button
            type="button"
            tabIndex={interactiveTabIndex}
            onClick={onClose}
            aria-label="Yan menüyü kapat"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.04] text-zinc-400 transition-colors duration-200 hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/70"
          >
            <X aria-hidden="true" size={19} />
          </button>
        ) : null}
      </div>

      <nav
        aria-label="Ana uygulama navigasyonu"
        className="min-h-0 flex-1 overflow-y-auto px-3 py-5"
      >
        <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.14em] text-zinc-600">
          Menü
        </p>
        <div className="space-y-1">
          {APP_NAVIGATION_ITEMS.filter(
            (item) =>
              !item.moderatorOnly ||
              user.platformRole === "MODERATOR" ||
              user.platformRole === "ADMIN",
          ).map((item) => {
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
                tabIndex={interactiveTabIndex}
                onClick={onClose}
                aria-current={isActive ? "page" : undefined}
                className={`group flex min-h-11 items-center gap-3 rounded-[14px] px-3 text-sm font-medium transition-[transform,color,background-color,box-shadow] duration-200 ease-out hover:translate-x-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-violet-500/65 motion-reduce:transform-none ${
                  isActive
                    ? "bg-violet-500/[0.13] text-white shadow-[inset_0_0_18px_rgba(124,58,237,0.08)]"
                    : "text-zinc-400 hover:bg-white/[0.045] hover:text-zinc-100"
                }`}
              >
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] transition-colors duration-200 ${
                    isActive
                      ? "bg-violet-500/15 text-violet-300"
                      : "bg-white/[0.035] text-zinc-500 group-hover:text-zinc-300"
                  }`}
                >
                  <Icon aria-hidden="true" size={17} />
                </span>
                <span>{item.label}</span>
                {isActive ? (
                  <span className="ml-auto h-1.5 w-1.5 rounded-full bg-violet-400 shadow-[0_0_10px_rgba(167,139,250,0.65)]" />
                ) : null}
              </Link>
            );
          })}
        </div>
      </nav>

      <div className="shrink-0 border-t border-white/[0.06] p-3">
        <div className="rounded-[18px] border border-white/[0.07] bg-white/[0.035] p-2.5">
          <Link
            href="/app/profil"
            tabIndex={interactiveTabIndex}
            onClick={onClose}
            className="flex min-w-0 items-center gap-3 rounded-[13px] p-1.5 transition-colors duration-200 hover:bg-white/[0.045] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/65"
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
          </Link>
          <button
            type="button"
            tabIndex={interactiveTabIndex}
            disabled={isSigningOut}
            onClick={handleSignOut}
            className="mt-1 flex h-10 w-full items-center gap-2.5 rounded-[12px] px-3 text-xs font-medium text-zinc-500 transition-colors duration-200 hover:bg-rose-500/[0.08] hover:text-rose-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400/55 disabled:cursor-wait disabled:opacity-60"
          >
            <LogOut aria-hidden="true" size={16} />
            {isSigningOut ? "Çıkış yapılıyor..." : "Çıkış Yap"}
          </button>
        </div>
      </div>
    </aside>
  );
}
