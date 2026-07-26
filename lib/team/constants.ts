export const PROJECT_ROLE_TYPE_VALUES = [
  "GAME_DEVELOPER",
  "FRONTEND_DEVELOPER",
  "BACKEND_DEVELOPER",
  "FULLSTACK_DEVELOPER",
  "GAME_DESIGNER",
  "LEVEL_DESIGNER",
  "UI_UX_DESIGNER",
  "THREE_D_ARTIST",
  "TWO_D_ARTIST",
  "ANIMATOR",
  "SOUND_DESIGNER",
  "MUSICIAN",
  "WRITER",
  "PRODUCER",
  "QA_TESTER",
  "COMMUNITY_MANAGER",
  "OTHER",
] as const;

export const EXPERIENCE_LEVEL_VALUES = [
  "BEGINNER",
  "INTERMEDIATE",
  "ADVANCED",
  "ANY",
] as const;

export const WORK_TYPE_VALUES = [
  "REMOTE",
  "HYBRID",
  "ON_SITE",
  "FLEXIBLE",
] as const;

export const COMMITMENT_TYPE_VALUES = [
  "HOBBY",
  "PART_TIME",
  "FULL_TIME",
  "FLEXIBLE",
] as const;

export const APPLICATION_STATUS_VALUES = [
  "PENDING",
  "ACCEPTED",
  "REJECTED",
  "WITHDRAWN",
] as const;

export type ProjectRoleTypeValue =
  (typeof PROJECT_ROLE_TYPE_VALUES)[number];
export type ExperienceLevelValue =
  (typeof EXPERIENCE_LEVEL_VALUES)[number];
export type WorkTypeValue = (typeof WORK_TYPE_VALUES)[number];
export type CommitmentTypeValue =
  (typeof COMMITMENT_TYPE_VALUES)[number];
export type ApplicationStatusValue =
  (typeof APPLICATION_STATUS_VALUES)[number];

export const PROJECT_ROLE_TYPE_OPTIONS = [
  { value: "GAME_DEVELOPER", label: "Oyun Geliştirici" },
  { value: "FRONTEND_DEVELOPER", label: "Ön Yüz Geliştirici" },
  { value: "BACKEND_DEVELOPER", label: "Arka Uç Geliştirici" },
  { value: "FULLSTACK_DEVELOPER", label: "Tam Yığın Geliştirici" },
  { value: "GAME_DESIGNER", label: "Oyun Tasarımcısı" },
  { value: "LEVEL_DESIGNER", label: "Seviye Tasarımcısı" },
  { value: "UI_UX_DESIGNER", label: "UI/UX Tasarımcısı" },
  { value: "THREE_D_ARTIST", label: "3B Sanatçı" },
  { value: "TWO_D_ARTIST", label: "2B Sanatçı" },
  { value: "ANIMATOR", label: "Animatör" },
  { value: "SOUND_DESIGNER", label: "Ses Tasarımcısı" },
  { value: "MUSICIAN", label: "Müzisyen" },
  { value: "WRITER", label: "Yazar" },
  { value: "PRODUCER", label: "Yapımcı" },
  { value: "QA_TESTER", label: "QA/Test Uzmanı" },
  { value: "COMMUNITY_MANAGER", label: "Topluluk Yöneticisi" },
  { value: "OTHER", label: "Diğer" },
] as const satisfies ReadonlyArray<{
  value: ProjectRoleTypeValue;
  label: string;
}>;

export const EXPERIENCE_LEVEL_OPTIONS = [
  { value: "ANY", label: "Deneyim Fark Etmez" },
  { value: "BEGINNER", label: "Başlangıç" },
  { value: "INTERMEDIATE", label: "Orta" },
  { value: "ADVANCED", label: "İleri" },
] as const satisfies ReadonlyArray<{
  value: ExperienceLevelValue;
  label: string;
}>;

export const WORK_TYPE_OPTIONS = [
  { value: "REMOTE", label: "Uzaktan" },
  { value: "HYBRID", label: "Hibrit" },
  { value: "ON_SITE", label: "Yerinde" },
  { value: "FLEXIBLE", label: "Esnek" },
] as const satisfies ReadonlyArray<{
  value: WorkTypeValue;
  label: string;
}>;

export const COMMITMENT_TYPE_OPTIONS = [
  { value: "HOBBY", label: "Hobi" },
  { value: "PART_TIME", label: "Yarı Zamanlı" },
  { value: "FULL_TIME", label: "Tam Zamanlı" },
  { value: "FLEXIBLE", label: "Esnek Katılım" },
] as const satisfies ReadonlyArray<{
  value: CommitmentTypeValue;
  label: string;
}>;

export const APPLICATION_STATUS_OPTIONS = [
  { value: "PENDING", label: "Bekliyor" },
  { value: "ACCEPTED", label: "Kabul Edildi" },
  { value: "REJECTED", label: "Reddedildi" },
  { value: "WITHDRAWN", label: "Geri Çekildi" },
] as const satisfies ReadonlyArray<{
  value: ApplicationStatusValue;
  label: string;
}>;

function getLabel<T extends string>(
  value: T,
  options: ReadonlyArray<{ value: T; label: string }>,
  fallback: string,
) {
  return options.find((option) => option.value === value)?.label ?? fallback;
}

export function getProjectRoleTypeLabel(value: ProjectRoleTypeValue) {
  return getLabel(value, PROJECT_ROLE_TYPE_OPTIONS, "Diğer");
}

export function getExperienceLevelLabel(value: ExperienceLevelValue) {
  return getLabel(value, EXPERIENCE_LEVEL_OPTIONS, "Belirtilmedi");
}

export function getWorkTypeLabel(value: WorkTypeValue) {
  return getLabel(value, WORK_TYPE_OPTIONS, "Belirtilmedi");
}

export function getCommitmentTypeLabel(value: CommitmentTypeValue) {
  return getLabel(value, COMMITMENT_TYPE_OPTIONS, "Belirtilmedi");
}

export function getApplicationStatusLabel(value: ApplicationStatusValue) {
  return getLabel(value, APPLICATION_STATUS_OPTIONS, "Bilinmeyen Durum");
}

export function getRoleTypesMatchingSearch(search: string) {
  const normalized = search.toLocaleLowerCase("tr-TR");

  return PROJECT_ROLE_TYPE_OPTIONS.filter((option) =>
    option.label.toLocaleLowerCase("tr-TR").includes(normalized),
  ).map((option) => option.value);
}
