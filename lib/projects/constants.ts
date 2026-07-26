export const PROJECT_STATUS_VALUES = [
  "DRAFT",
  "RECRUITING",
  "IN_DEVELOPMENT",
  "PAUSED",
  "COMPLETED",
  "CANCELLED",
] as const;

export const PROJECT_VISIBILITY_VALUES = [
  "PUBLIC",
  "UNLISTED",
  "PRIVATE",
] as const;

export const PROJECT_STATUS_OPTIONS = [
  { value: "DRAFT", label: "Taslak" },
  { value: "RECRUITING", label: "Ekip Arıyor" },
  { value: "IN_DEVELOPMENT", label: "Geliştiriliyor" },
  { value: "PAUSED", label: "Duraklatıldı" },
  { value: "COMPLETED", label: "Tamamlandı" },
  { value: "CANCELLED", label: "İptal Edildi" },
] as const;

export const PROJECT_VISIBILITY_OPTIONS = [
  { value: "PRIVATE", label: "Özel" },
  { value: "UNLISTED", label: "Bağlantıyla Erişilebilir" },
  { value: "PUBLIC", label: "Herkese Açık" },
] as const;

export const GAME_CATEGORY_OPTIONS = [
  "Aksiyon",
  "Macera",
  "Rol Yapma",
  "Strateji",
  "Simülasyon",
  "Korku",
  "Yarış",
  "Bulmaca",
  "Platform",
  "Hayatta Kalma",
  "Çok Oyunculu",
  "Mobil Oyun",
  "Diğer",
] as const;

export const DESIGN_CATEGORY_OPTIONS = [
  "UI Tasarımı",
  "UX Tasarımı",
  "2D Tasarım",
  "3D Tasarım",
  "Konsept Tasarımı",
  "Karakter Tasarımı",
  "Çevre Tasarımı",
  "Animasyon",
] as const;

export const PROJECT_CATEGORY_OPTIONS = [
  ...new Set([...GAME_CATEGORY_OPTIONS, ...DESIGN_CATEGORY_OPTIONS]),
];

export const GAME_ENGINE_OPTIONS = [
  "Unreal Engine",
  "Unity",
  "Godot",
  "GameMaker",
  "Özel Motor",
  "Henüz Belirlenmedi",
  "Diğer",
] as const;

export const DESIGN_TOOL_OPTIONS = [
  "Figma",
  "Blender",
  "Maya",
  "Photoshop",
  "Illustrator",
  "Krita",
  "Henüz Belirlenmedi",
  "Diğer",
] as const;

export const PROJECT_ENGINE_OPTIONS = [
  ...new Set([...GAME_ENGINE_OPTIONS, ...DESIGN_TOOL_OPTIONS]),
];

export const PROJECT_PLATFORM_OPTIONS = [
  "Windows",
  "macOS",
  "Linux",
  "Web",
  "Android",
  "iOS",
  "Konsol",
  "Çoklu Platform",
] as const;

export type ProjectStatusValue = (typeof PROJECT_STATUS_VALUES)[number];
export type ProjectVisibilityValue =
  (typeof PROJECT_VISIBILITY_VALUES)[number];
export type ProjectCategoryValue =
  (typeof PROJECT_CATEGORY_OPTIONS)[number];
export type ProjectEngineValue = (typeof PROJECT_ENGINE_OPTIONS)[number];
export type ProjectPlatformValue = (typeof PROJECT_PLATFORM_OPTIONS)[number];

export function getProjectStatusLabel(status: ProjectStatusValue) {
  return (
    PROJECT_STATUS_OPTIONS.find((option) => option.value === status)?.label ??
    "Bilinmeyen Durum"
  );
}

export function getProjectVisibilityLabel(
  visibility: ProjectVisibilityValue,
) {
  return (
    PROJECT_VISIBILITY_OPTIONS.find(
      (option) => option.value === visibility,
    )?.label ?? "Bilinmeyen Görünürlük"
  );
}
