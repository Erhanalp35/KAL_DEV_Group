"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import {
  ArrowRight,
  LoaderCircle,
  LockKeyhole,
  MailCheck,
} from "lucide-react";
import AuthField from "./AuthField";
import GoogleSignInButton from "./GoogleSignInButton";
import {
  signInSchema,
  verificationEmailSchema,
} from "@/lib/validation/auth";

const REMEMBERED_EMAIL_KEY = "kaldev-remembered-email";

export default function LoginForm({
  googleEnabled,
  verificationStatus,
}: {
  googleEnabled: boolean;
  verificationStatus?: "basarili" | "gecersiz" | "suresi-doldu";
}) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberEmail, setRememberEmail] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isResendingVerification, setIsResendingVerification] = useState(false);
  const [verificationMessage, setVerificationMessage] = useState("");

  useEffect(() => {
    const hydrationFrame = window.requestAnimationFrame(() => {
      const rememberedEmail = window.localStorage.getItem(REMEMBERED_EMAIL_KEY);

      if (rememberedEmail) {
        setEmail(rememberedEmail);
        setRememberEmail(true);
      }
    });

    return () => window.cancelAnimationFrame(hydrationFrame);
  }, []);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    const parsedCredentials = signInSchema.safeParse({ email, password });

    if (!parsedCredentials.success) {
      setError(
        parsedCredentials.error.issues[0]?.message ?? "Formu kontrol edin.",
      );
      return;
    }

    setIsSubmitting(true);

    try {
      const result = await signIn("credentials", {
        email: parsedCredentials.data.email,
        password: parsedCredentials.data.password,
        redirect: false,
        redirectTo: "/app",
      });

      if (result?.error) {
        setError("E-posta veya şifre hatalı.");
        return;
      }

      if (rememberEmail) {
        window.localStorage.setItem(
          REMEMBERED_EMAIL_KEY,
          parsedCredentials.data.email,
        );
      } else {
        window.localStorage.removeItem(REMEMBERED_EMAIL_KEY);
      }

      router.replace(result?.url ?? "/app");
      router.refresh();
    } catch {
      setError("Giriş şu anda tamamlanamıyor. Lütfen tekrar deneyin.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResendVerification = async () => {
    setError("");
    setVerificationMessage("");

    const parsedEmail = verificationEmailSchema.safeParse({ email });

    if (!parsedEmail.success) {
      setError(
        parsedEmail.error.issues[0]?.message ?? "E-posta adresini kontrol edin.",
      );
      return;
    }

    setIsResendingVerification(true);

    try {
      const response = await fetch("/api/auth/resend-verification", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-KALDEV-LANGUAGE": document.documentElement.lang,
        },
        body: JSON.stringify({ email: parsedEmail.data.email }),
      });
      const result = (await response.json()) as { message?: string };

      if (!response.ok) {
        setError(result.message ?? "Doğrulama e-postası gönderilemedi.");
        return;
      }

      setVerificationMessage(
        result.message ??
          "Doğrulama bağlantısı e-posta adresine yeniden gönderildi.",
      );
    } catch {
      setError("Doğrulama servisine ulaşılamadı. Lütfen tekrar deneyin.");
    } finally {
      setIsResendingVerification(false);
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

      {verificationStatus ? (
        <p
          role="status"
          className={`mb-4 rounded-xl border px-3 py-2.5 text-xs ${
            verificationStatus === "basarili"
              ? "border-emerald-400/20 bg-emerald-500/[0.08] text-emerald-300"
              : "border-rose-400/20 bg-rose-500/[0.08] text-rose-300"
          }`}
        >
          {verificationStatus === "basarili"
            ? "E-posta adresin doğrulandı. Şimdi giriş yapabilirsin."
            : verificationStatus === "suresi-doldu"
              ? "Doğrulama bağlantısının süresi dolmuş veya bağlantı daha önce kullanılmış."
              : "E-posta doğrulama bağlantısı geçersiz."}
        </p>
      ) : null}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <AuthField
          id="login-email"
          name="email"
          type="email"
          label="E-posta"
          autoComplete="email"
          placeholder="ornek@kaldev.com"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />
        <AuthField
          id="login-password"
          name="password"
          type="password"
          label="Şifre"
          autoComplete="current-password"
          placeholder="En az 8 karakter"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[var(--kal-muted)]">
            <input
              type="checkbox"
              checked={rememberEmail}
              onChange={(event) => setRememberEmail(event.target.checked)}
              className="h-4 w-4 rounded border-[var(--kal-border)] accent-violet-600"
            />
            Beni hatırla
          </label>
          <button
            type="button"
            onClick={handleResendVerification}
            disabled={isResendingVerification}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-violet-400 transition-colors hover:text-violet-300 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isResendingVerification ? (
              <LoaderCircle aria-hidden="true" size={13} className="animate-spin" />
            ) : (
              <MailCheck aria-hidden="true" size={13} />
            )}
            Doğrulama E-postasını Gönder
          </button>
        </div>

        {error ? (
          <p
            role="alert"
            className="rounded-xl border border-rose-400/15 bg-rose-500/[0.07] px-3 py-2.5 text-xs text-rose-400"
          >
            {error}
          </p>
        ) : null}

        {verificationMessage ? (
          <p
            role="status"
            className="rounded-xl border border-emerald-400/15 bg-emerald-500/[0.07] px-3 py-2.5 text-xs text-emerald-300"
          >
            {verificationMessage}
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
            <LockKeyhole aria-hidden="true" size={17} />
          )}
          Giriş Yap
          {!isSubmitting && (
            <ArrowRight
              aria-hidden="true"
              size={16}
              className="transition-transform duration-200 group-hover:translate-x-0.5"
            />
          )}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-[var(--kal-muted)]">
        Hesabın yok mu?{" "}
        <Link
          href="/kayit"
          className="font-semibold text-violet-400 transition-colors hover:text-violet-300"
        >
          Kayıt Ol
        </Link>
      </p>
    </>
  );
}
