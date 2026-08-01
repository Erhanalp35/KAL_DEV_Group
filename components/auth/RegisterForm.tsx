"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, LoaderCircle, UserPlus } from "lucide-react";
import AuthField from "./AuthField";
import GoogleSignInButton from "./GoogleSignInButton";
import { registerFormSchema } from "@/lib/validation/auth";

type FieldErrors = Partial<
  Record<
    "displayName" | "username" | "email" | "password" | "passwordConfirm",
    string
  >
>;

export default function RegisterForm({
  googleEnabled,
}: {
  googleEnabled: boolean;
}) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [verificationUrl, setVerificationUrl] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [formError, setFormError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError("");
    setFieldErrors({});

    const formData = new FormData(event.currentTarget);
    const parsedForm = registerFormSchema.safeParse({
      displayName: formData.get("displayName"),
      username: formData.get("username"),
      email: formData.get("email"),
      password: formData.get("password"),
      passwordConfirm: formData.get("passwordConfirm"),
      acceptTerms: formData.get("acceptTerms") === "on",
    });

    if (!parsedForm.success) {
      const nextFieldErrors: FieldErrors = {};

      for (const issue of parsedForm.error.issues) {
        const field = issue.path[0] as keyof FieldErrors | undefined;

        if (field && !nextFieldErrors[field]) {
          nextFieldErrors[field] = issue.message;
        }
      }

      setFieldErrors(nextFieldErrors);
      setFormError(
        parsedForm.error.issues.find((issue) => issue.path[0] === "acceptTerms")
          ?.message ?? "",
      );
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-KALDEV-LANGUAGE": document.documentElement.lang,
        },
        body: JSON.stringify({
          displayName: parsedForm.data.displayName,
          username: parsedForm.data.username,
          email: parsedForm.data.email,
          password: parsedForm.data.password,
        }),
      });
      const result = (await response.json()) as {
        message?: string;
        verificationUrl?: string;
      };

      if (!response.ok) {
        setFormError(result.message ?? "Kayıt tamamlanamadı.");
        return;
      }

      setSuccessMessage(
        result.message ??
          "Hesabın oluşturuldu. E-posta adresini doğruladıktan sonra giriş yapabilirsin.",
      );
      setVerificationUrl(result.verificationUrl ?? "");
    } catch {
      setFormError("Kayıt servisine ulaşılamadı. Lütfen tekrar deneyin.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <GoogleSignInButton enabled={googleEnabled} />

      <div className="my-5 flex items-center gap-3">
        <span className="h-px flex-1 bg-[var(--kal-border)]" />
        <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--kal-muted)]">
          veya e-posta ile
        </span>
        <span className="h-px flex-1 bg-[var(--kal-border)]" />
      </div>

      {successMessage ? (
        <div className="rounded-[16px] border border-emerald-400/20 bg-emerald-500/[0.08] p-4 text-sm text-emerald-100">
          <div className="flex items-start gap-2.5">
            <CheckCircle2
              aria-hidden="true"
              size={18}
              className="mt-0.5 shrink-0 text-emerald-300"
            />
            <div>
              <p className="font-semibold">E-posta doğrulaması gerekli</p>
              <p className="mt-1 leading-6 text-emerald-100/75">
                {successMessage}
              </p>
              {verificationUrl ? (
                <a
                  href={verificationUrl}
                  className="mt-3 inline-flex items-center gap-1.5 font-semibold text-violet-300 hover:text-violet-200"
                >
                  Yerel doğrulama bağlantısını aç
                  <ArrowRight aria-hidden="true" size={15} />
                </a>
              ) : null}
            </div>
          </div>
        </div>
      ) : (
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <AuthField
          id="register-display-name"
          name="displayName"
          type="text"
          label="Görünen ad"
          autoComplete="name"
          placeholder="Erhan Yılmaz"
          error={fieldErrors.displayName}
          required
        />
        <AuthField
          id="register-username"
          name="username"
          type="text"
          label="Kullanıcı adı"
          autoComplete="username"
          placeholder="erhan_dev"
          error={fieldErrors.username}
          required
        />
        <AuthField
          id="register-email"
          name="email"
          type="email"
          label="E-posta"
          autoComplete="email"
          placeholder="ornek@kaldev.com"
          error={fieldErrors.email}
          required
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <AuthField
            id="register-password"
            name="password"
            type="password"
            label="Şifre"
            autoComplete="new-password"
            placeholder="En az 8 karakter"
            error={fieldErrors.password}
            required
          />
          <AuthField
            id="register-password-confirm"
            name="passwordConfirm"
            type="password"
            label="Şifre tekrarı"
            autoComplete="new-password"
            placeholder="Şifreyi tekrar gir"
            error={fieldErrors.passwordConfirm}
            required
          />
        </div>

        <label className="flex cursor-pointer items-start gap-2.5 text-xs leading-5 text-[var(--kal-muted)]">
          <input
            name="acceptTerms"
            type="checkbox"
            className="mt-0.5 h-4 w-4 shrink-0 rounded border-[var(--kal-border)] accent-violet-600"
          />
          Kullanım koşullarını ve gizlilik ilkelerini kabul ediyorum.
        </label>

        {formError ? (
          <p
            role="alert"
            className="rounded-xl border border-rose-400/15 bg-rose-500/[0.07] px-3 py-2.5 text-xs text-rose-400"
          >
            {formError}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={isSubmitting}
          className="group flex h-12 w-full items-center justify-center gap-2 rounded-[15px] bg-violet-600 px-5 text-sm font-semibold text-white shadow-[0_12px_32px_rgba(124,58,237,0.24)] transition-[transform,background-color,box-shadow] duration-200 hover:-translate-y-0.5 hover:bg-violet-500 hover:shadow-[0_16px_38px_rgba(124,58,237,0.32)] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? (
            <LoaderCircle aria-hidden="true" size={17} className="animate-spin" />
          ) : (
            <UserPlus aria-hidden="true" size={17} />
          )}
          Hesap Oluştur
          {!isSubmitting && (
            <ArrowRight
              aria-hidden="true"
              size={16}
              className="transition-transform duration-200 group-hover:translate-x-0.5"
            />
          )}
        </button>
      </form>
      )}

      <p className="mt-6 text-center text-sm text-[var(--kal-muted)]">
        Zaten hesabın var mı?{" "}
        <Link
          href="/giris"
          className="font-semibold text-violet-400 transition-colors hover:text-violet-300"
        >
          Giriş Yap
        </Link>
      </p>
    </>
  );
}
