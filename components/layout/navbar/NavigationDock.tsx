"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Compass,
  Gamepad2,
  Palette,
  Users,
  type LucideIcon,
} from "lucide-react";

type NavigationItem = {
  label: string;
  href: string;
  icon: LucideIcon;
};

const NAVIGATION_ITEMS: NavigationItem[] = [
  { label: "Keşfet", href: "/", icon: Compass },
  { label: "Oyunlar", href: "/oyunlar", icon: Gamepad2 },
  { label: "Tasarımlar", href: "/tasarimlar", icon: Palette },
  { label: "Topluluk", href: "/topluluk", icon: Users },
];

export default function NavigationDock({
  isScrolled,
}: {
  isScrolled: boolean;
}) {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Platform navigasyonu"
      className={`mx-auto hidden h-[50px] w-fit items-center gap-1 rounded-[18px] border border-[var(--kal-border)] bg-[var(--kal-dock)] p-1 shadow-[var(--kal-dock-shadow)] backdrop-blur-xl transition-[margin,background-color,box-shadow] duration-[250ms] ease-out min-[1100px]:flex ${
        isScrolled ? "mt-1" : "mt-2.5"
      } motion-reduce:transition-none`}
    >
      {NAVIGATION_ITEMS.map((item) => {
        const Icon = item.icon;
        const isActive = pathname === item.href;

        return (
          <Link
            key={item.label}
            href={item.href}
            aria-current={isActive ? "page" : undefined}
            className={`group relative flex h-[42px] items-center gap-2 whitespace-nowrap rounded-[13px] px-4 text-sm font-medium transition-[transform,color,background-color,box-shadow] duration-200 ease-out hover:-translate-y-px hover:bg-[var(--kal-control-hover)] hover:text-[var(--kal-text)] motion-reduce:transform-none ${
              isActive
                ? "bg-violet-600 text-white shadow-[0_5px_18px_rgba(124,58,237,0.28),inset_0_1px_rgba(255,255,255,0.12)]"
                : "text-[var(--kal-muted)]"
            }`}
          >
            <Icon
              aria-hidden="true"
              size={16}
              className={
                isActive
                  ? "text-violet-100"
                  : "transition-colors duration-200 group-hover:text-[var(--kal-text-soft)]"
              }
            />
            <span>{item.label}</span>
            {isActive ? (
              <span className="absolute bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-white/80" />
            ) : null}
          </Link>
        );
      })}
    </nav>
  );
}
