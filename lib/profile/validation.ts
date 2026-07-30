import { z } from "zod";

const optionalUrl = z
  .string()
  .trim()
  .max(2048, "Bağlantı çok uzun.")
  .refine(
    (value) => value.length === 0 || /^https?:\/\/\S+$/i.test(value),
    "Geçerli bir http veya https bağlantısı gir.",
  );

const optionalMediaUrl = z
  .string()
  .trim()
  .max(2048, "Görsel bağlantısı çok uzun.")
  .refine(
    (value) =>
      value.length === 0 ||
      value.startsWith("/uploads/showcase/") ||
      value.startsWith("/api/media/") ||
      /^https?:\/\/\S+$/i.test(value),
    "Geçerli bir profil görseli seç.",
  );

const commaSeparatedList = z
  .string()
  .trim()
  .max(600, "Liste çok uzun.")
  .transform((value) =>
    Array.from(
      new Set(
        value
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
      ),
    ).slice(0, 20),
  );

export const profileFormSchema = z.object({
  displayName: z
    .string()
    .trim()
    .min(2, "Görünen ad en az 2 karakter olmalı.")
    .max(80, "Görünen ad en fazla 80 karakter olabilir."),
  bio: z.string().trim().max(500, "Hakkımda alanı en fazla 500 karakter olabilir."),
  location: z.string().trim().max(120, "Konum en fazla 120 karakter olabilir."),
  websiteUrl: optionalUrl,
  portfolioUrl: optionalUrl,
  githubUrl: optionalUrl,
  avatarUrl: optionalMediaUrl,
  bannerUrl: optionalMediaUrl,
  skills: commaSeparatedList,
  tools: commaSeparatedList,
});

export const settingsFormSchema = z.object({
  profileVisibility: z.enum(["PUBLIC", "MEMBERS_ONLY", "PRIVATE"]),
  messagePermission: z.enum(["REQUESTS", "FOLLOWING", "NOBODY"]),
  theme: z.enum(["SYSTEM", "DARK", "LIGHT"]),
  showOnlineStatus: z.boolean(),
  showActivity: z.boolean(),
  notifyApplications: z.boolean(),
  notifyProjectInvites: z.boolean(),
  notifyComments: z.boolean(),
  notifyReactions: z.boolean(),
  notifyFollows: z.boolean(),
  notifyMessages: z.boolean(),
});

export const profileUserIdSchema = z.string().cuid();
