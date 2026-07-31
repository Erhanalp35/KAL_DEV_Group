"use client";

import { useEffect, useState, type ReactNode } from "react";
import AppSidebar from "./AppSidebar";
import AppTopbar from "./AppTopbar";
import type { AppUser } from "./types";

export default function AppShell({
  user,
  unreadNotificationCount,
  children,
}: {
  user: AppUser;
  unreadNotificationCount: number;
  children: ReactNode;
}) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    if (!isSidebarOpen) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsSidebarOpen(false);
      }
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isSidebarOpen]);

  return (
    <div className="kaldev-app min-h-dvh bg-[var(--app-background)] text-zinc-100">
      <AppSidebar user={user} variant="desktop" />

      <button
        type="button"
        aria-label="Yan menüyü kapat"
        aria-hidden={!isSidebarOpen}
        tabIndex={isSidebarOpen ? 0 : -1}
        onClick={() => setIsSidebarOpen(false)}
        className={`fixed inset-0 z-40 bg-black/65 backdrop-blur-sm transition-opacity duration-[180ms] lg:hidden ${
          isSidebarOpen
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0"
        } motion-reduce:transition-none`}
      />

      <AppSidebar
        user={user}
        variant="mobile"
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      <div className="relative min-h-dvh lg:pl-[292px]">
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 overflow-hidden lg:left-[292px]"
        >
          <span className="absolute -right-44 -top-52 h-[560px] w-[560px] rounded-full bg-blue-700/[0.07] blur-[150px]" />
          <span className="absolute -left-44 top-1/3 h-[520px] w-[520px] rounded-full bg-violet-700/[0.08] blur-[150px] lg:left-[-220px]" />
          <span className="absolute inset-0 opacity-[0.022] [background-image:linear-gradient(rgba(139,92,246,.25)_1px,transparent_1px),linear-gradient(90deg,rgba(139,92,246,.25)_1px,transparent_1px)] [background-size:64px_64px]" />
        </div>

        <AppTopbar
          user={user}
          unreadNotificationCount={unreadNotificationCount}
          isSidebarOpen={isSidebarOpen}
          onSidebarToggle={() => setIsSidebarOpen((current) => !current)}
        />

        <main className="relative z-10 mx-auto w-full max-w-[1500px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-9">
          {children}
        </main>
      </div>
    </div>
  );
}
