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
  moderatorOnly?: boolean;
};

export const APP_NAVIGATION_ITEMS: AppNavigationItem[] = [
  { label: "Ana Sayfa", href: "/app", icon: Home },
  { label: "Projeler", href: "/app/projeler", icon: FolderKanban },
  { label: "Tamamlananlar", href: "/app/tamamlananlar", icon: Images },
  { label: "Ekip Bul", href: "/app/ekip-bul", icon: UserRoundSearch },
  { label: "Topluluk", href: "/app/topluluk", icon: Users },
  { label: "Sesli Odalar", href: "/app/sesli-odalar", icon: Radio },
  { label: "Mesajlar", href: "/app/mesajlar", icon: MessageCircle },
  { label: "Arkadaşlar", href: "/app/arkadaslar", icon: UserRoundPlus },
  { label: "Kullanıcılar", href: "/app/kullanicilar", icon: Contact },
  { label: "Bildirimler", href: "/app/bildirimler", icon: Bell },
  {
    label: "Moderasyon",
    href: "/app/moderasyon",
    icon: ShieldCheck,
    moderatorOnly: true,
  },
  { label: "Profil", href: "/app/profil", icon: UserRound },
  { label: "Ayarlar", href: "/app/ayarlar", icon: Settings },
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
