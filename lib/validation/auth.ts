import { z } from "zod";

const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, "E-posta adresi zorunludur.")
  .max(320, "E-posta adresi çok uzun.")
  .email("Geçerli bir e-posta adresi girin.");

const passwordSchema = z
  .string()
  .min(8, "Şifre en az 8 karakter olmalıdır.")
  .max(72, "Şifre en fazla 72 karakter olabilir.");

const usernameSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(3, "Kullanıcı adı en az 3 karakter olmalıdır.")
  .max(24, "Kullanıcı adı en fazla 24 karakter olabilir.")
  .regex(
    /^[a-z0-9_]+$/,
    "Kullanıcı adı yalnızca harf, rakam ve alt çizgi içerebilir.",
  );

export const signInSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
});

export const verificationEmailSchema = z.object({
  email: emailSchema,
});

export const registerInputSchema = z.object({
  displayName: z
    .string()
    .trim()
    .min(2, "Görünen ad en az 2 karakter olmalıdır.")
    .max(80, "Görünen ad en fazla 80 karakter olabilir."),
  username: usernameSchema,
  email: emailSchema,
  password: passwordSchema,
});

export const registerFormSchema = registerInputSchema
  .extend({
    passwordConfirm: z.string(),
    acceptTerms: z.literal(true, {
      error: "Kullanım koşullarını kabul etmelisiniz.",
    }),
  })
  .refine((data) => data.password === data.passwordConfirm, {
    message: "Şifreler eşleşmiyor.",
    path: ["passwordConfirm"],
  });

export type RegisterInput = z.infer<typeof registerInputSchema>;
