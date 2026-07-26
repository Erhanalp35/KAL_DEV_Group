import type { Award } from "@/components/landing/AwardCard";

export const LANDING_AWARD_DEFAULTS: Award[] = [
  {
    category: "Haftanın Oyunu",
    period: "Hafta 31",
    title: "Project Nebula",
    description:
      "Kayıp bir yıldız sisteminde ekip çalışmasını merkeze alan atmosferik keşif oyunu.",
    participantCount: 4,
    rating: "0.0",
    likes: "0",
    dislikes: "0",
    comments: "0",
    tone: "violet",
    avatars: ["EN", "AY", "SD"],
  },
  {
    category: "Haftanın Tasarımı",
    period: "Hafta 31",
    title: "Echoes UI System",
    description:
      "Bilim kurgu oyunları için erişilebilirlik odaklı, modüler arayüz tasarım sistemi.",
    participantCount: 3,
    rating: "0.0",
    likes: "0",
    dislikes: "0",
    comments: "0",
    tone: "blue",
    avatars: ["SE", "NK", "BL"],
  },
  {
    category: "Yılın Oyunu",
    period: "2026",
    title: "Anatolia: First Light",
    description:
      "Anadolu mitolojisini modern aksiyon ve güçlü bir anlatımla buluşturan bağımsız yapım.",
    participantCount: 8,
    rating: "0.0",
    likes: "0",
    dislikes: "0",
    comments: "0",
    tone: "gold",
    prestigious: true,
    avatars: ["MK", "ZE", "DA"],
  },
  {
    category: "Yılın Tasarımı",
    period: "2026",
    title: "Lumen Worlds",
    description:
      "Işık, renk ve hareket üzerinden yaşayan dünyalar kuran özgün çevre tasarımı.",
    participantCount: 5,
    rating: "0.0",
    likes: "0",
    dislikes: "0",
    comments: "0",
    tone: "rose",
    prestigious: true,
    avatars: ["EL", "OA", "CT"],
  },
];
