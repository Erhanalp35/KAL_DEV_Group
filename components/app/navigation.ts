import {
  Bell,
  Contact,
  FolderKanban,
  Images,
  Home,
  MessageCircle,
  ShieldCheck,
  Radio,
  Settings,
  UserRound,
  UserRoundPlus,
  UserRoundSearch,
  Users,
  type LucideIcon,
} from "lucide-react";

export type AppNavigationItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  section: "production" | "community" | "management" | "account";
  moderatorOnly?: boolean;
};

export const APP_NAVIGATION_ITEMS: AppNavigationItem[] = [
  {
    label: "Ana Sayfa",
    href: "/app",
    icon: Home,
    section: "production",
  },
  {
    label: "Projeler",
    href: "/app/projeler",
    icon: FolderKanban,
    section: "production",
  },
  {
    label: "Tamamlananlar",
    href: "/app/tamamlananlar",
    icon: Images,
    section: "production",
  },
  {
    label: "Ekip Bul",
    href: "/app/ekip-bul",
    icon: UserRoundSearch,
    section: "production",
  },
  {
    label: "Topluluk",
    href: "/app/topluluk",
    icon: Users,
    section: "community",
  },
  {
    label: "Sesli Odalar",
    href: "/app/sesli-odalar",
    icon: Radio,
    section: "community",
  },
  {
    label: "Mesajlar",
    href: "/app/mesajlar",
    icon: MessageCircle,
    section: "community",
  },
  {
    label: "Arkadaşlar",
    href: "/app/arkadaslar",
    icon: UserRoundPlus,
    section: "community",
  },
  {
    label: "Kullanıcılar",
    href: "/app/kullanicilar",
    icon: Contact,
    section: "community",
  },
  {
    label: "Bildirimler",
    href: "/app/bildirimler",
    icon: Bell,
    section: "community",
  },
  {
    label: "Moderasyon",
    href: "/app/moderasyon",
    icon: ShieldCheck,
    section: "management",
    moderatorOnly: true,
  },
  {
    label: "Profil",
    href: "/app/profil",
    icon: UserRound,
    section: "account",
  },
  {
    label: "Ayarlar",
    href: "/app/ayarlar",
    icon: Settings,
    section: "account",
  },
];

export function getAppPageTitle(pathname: string) {
  if (pathname.startsWith("/app/projeler")) {
    return "Projeler";
  }

  if (pathname.startsWith("/app/tamamlananlar")) {
    return "Tamamlananlar";
  }

  if (pathname.startsWith("/app/moderasyon")) {
    return "Moderasyon";
  }

  if (
    pathname.startsWith("/app/ekip-bul") ||
    pathname.startsWith("/app/basvurularim")
  ) {
    return pathname.startsWith("/app/basvurularim")
      ? "Başvurularım"
      : "Ekip Bul";
  }

  return (
    APP_NAVIGATION_ITEMS.find((item) => item.href === pathname)?.label ??
    "KAL DEV"
  );
}
