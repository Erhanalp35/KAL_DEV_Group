import { z } from "zod";
import {
  APPLICATION_STATUS_VALUES,
  COMMITMENT_TYPE_VALUES,
  EXPERIENCE_LEVEL_VALUES,
  PROJECT_ROLE_TYPE_VALUES,
  WORK_TYPE_VALUES,
} from "./constants";

export const teamRoleFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Rol başlığı en az 3 karakter olmalıdır.")
    .max(80, "Rol başlığı en fazla 80 karakter olabilir."),
  roleType: z.enum(PROJECT_ROLE_TYPE_VALUES, {
    error: "Geçerli bir rol türü seçin.",
  }),
  description: z
    .string()
    .trim()
    .min(20, "Kısa açıklama en az 20 karakter olmalıdır.")
    .max(220, "Kısa açıklama en fazla 220 karakter olabilir."),
  responsibilities: z
    .string()
    .trim()
    .min(20, "Sorumluluklar en az 20 karakter olmalıdır.")
    .max(4_000, "Sorumluluklar en fazla 4.000 karakter olabilir."),
  requirements: z
    .string()
    .trim()
    .min(20, "Aranan özellikler en az 20 karakter olmalıdır.")
    .max(4_000, "Aranan özellikler en fazla 4.000 karakter olabilir."),
  experienceLevel: z.enum(EXPERIENCE_LEVEL_VALUES, {
    error: "Geçerli bir deneyim seviyesi seçin.",
  }),
  workType: z.enum(WORK_TYPE_VALUES, {
    error: "Geçerli bir çalışma şekli seçin.",
  }),
  commitment: z.enum(COMMITMENT_TYPE_VALUES, {
    error: "Geçerli bir katılım türü seçin.",
  }),
  openings: z.coerce
    .number({ error: "Kontenjanı sayı olarak girin." })
    .int("Kontenjan tam sayı olmalıdır.")
    .min(1, "En az 1 kişilik kontenjan açmalısın.")
    .max(20, "Bir rol için en fazla 20 kişilik kontenjan açabilirsin."),
});

export const applicationFormSchema = z.object({
  message: z
    .string()
    .trim()
    .min(30, "Başvuru mesajı en az 30 karakter olmalıdır.")
    .max(1_500, "Başvuru mesajı en fazla 1.500 karakter olabilir."),
  experienceSummary: z
    .string()
    .trim()
    .min(20, "Deneyim özeti en az 20 karakter olmalıdır.")
    .max(1_000, "Deneyim özeti en fazla 1.000 karakter olabilir."),
  portfolioUrl: z
    .string()
    .trim()
    .max(2_048, "Portföy bağlantısı çok uzun.")
    .refine(
      (value) => {
        if (!value) {
          return true;
        }

        try {
          const url = new URL(value);
          return url.protocol === "https:" || url.protocol === "http:";
        } catch {
          return false;
        }
      },
      "Geçerli bir http veya https bağlantısı girin.",
    ),
});

export const applicationStatusSchema = z.enum(APPLICATION_STATUS_VALUES);
export const teamEntityIdSchema = z
  .string()
  .trim()
  .min(10, "Geçersiz kayıt.")
  .max(64, "Geçersiz kayıt.");

export type TeamRoleFormInput = z.infer<typeof teamRoleFormSchema>;
export type ApplicationFormInput = z.infer<typeof applicationFormSchema>;

