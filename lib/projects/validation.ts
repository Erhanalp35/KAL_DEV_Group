import { z } from "zod";
import {
  PROJECT_CATEGORY_OPTIONS,
  PROJECT_ENGINE_OPTIONS,
  PROJECT_PLATFORM_OPTIONS,
  PROJECT_STATUS_VALUES,
  PROJECT_VISIBILITY_VALUES,
} from "./constants";

export const projectFormSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(3, "Proje adı en az 3 karakter olmalıdır.")
      .max(80, "Proje adı en fazla 80 karakter olabilir."),
    shortDescription: z
      .string()
      .trim()
      .min(10, "Kısa açıklama en az 10 karakter olmalıdır.")
      .max(180, "Kısa açıklama en fazla 180 karakter olabilir."),
    description: z
      .string()
      .trim()
      .min(30, "Detaylı açıklama en az 30 karakter olmalıdır.")
      .max(8_000, "Detaylı açıklama en fazla 8.000 karakter olabilir."),
    kind: z.enum(["GAME", "DESIGN"], {
      error: "Projenin oyun mu tasarım mı olduğunu seçin.",
    }),
    category: z.enum(PROJECT_CATEGORY_OPTIONS, {
      error: "Geçerli bir kategori seçin.",
    }),
    genres: z
      .array(z.enum(PROJECT_CATEGORY_OPTIONS))
      .min(1, "En az bir oyun türü seçmelisiniz.")
      .max(6, "En fazla 6 oyun türü seçebilirsiniz."),
    engine: z.enum(PROJECT_ENGINE_OPTIONS, {
      error: "Geçerli bir oyun motoru seçin.",
    }),
    platforms: z
      .array(
        z.enum(PROJECT_PLATFORM_OPTIONS, {
          error: "Geçerli bir platform seçin.",
        }),
      )
      .min(1, "En az bir platform seçmelisiniz.")
      .max(
        PROJECT_PLATFORM_OPTIONS.length,
        "Seçilen platformları kontrol edin.",
      ),
    status: z.enum(PROJECT_STATUS_VALUES, {
      error: "Geçerli bir proje durumu seçin.",
    }),
    visibility: z.enum(PROJECT_VISIBILITY_VALUES, {
      error: "Geçerli bir görünürlük seçin.",
    }),
    teamSize: z.coerce
      .number({ error: "Mevcut ekip büyüklüğünü sayı olarak girin." })
      .int("Mevcut ekip büyüklüğü tam sayı olmalıdır.")
      .min(1, "Mevcut ekip en az 1 kişi olmalıdır.")
      .max(50, "Mevcut ekip en fazla 50 kişi olabilir."),
    maxTeamSize: z.coerce
      .number({ error: "Hedef ekip büyüklüğünü sayı olarak girin." })
      .int("Hedef ekip büyüklüğü tam sayı olmalıdır.")
      .min(1, "Hedef ekip en az 1 kişi olmalıdır.")
      .max(50, "Hedef ekip en fazla 50 kişi olabilir."),
  })
  .superRefine((data, context) => {
    if (data.maxTeamSize < data.teamSize) {
      context.addIssue({
        code: "custom",
        path: ["maxTeamSize"],
        message:
          "Hedef ekip büyüklüğü mevcut ekip büyüklüğünden küçük olamaz.",
      });
    }
  });

export const projectStatusSchema = z.enum(PROJECT_STATUS_VALUES);
export const projectPublicationIntentSchema = z.enum(["publish", "draft"]);

export type ProjectFormInput = z.infer<typeof projectFormSchema>;
