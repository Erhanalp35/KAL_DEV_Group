"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { ArrowRight, LoaderCircle, LockKeyhole } from "lucide-react";
import AuthField from "./AuthField";
import { signInSchema } from "@/lib/validation/auth";

const REMEMBERED_EMAIL_KEY = "kaldev-remembered-email";

export default function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberEmail, setRememberEmail] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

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

  return (
    <>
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
            disabled
            title="Yakında"
            className="text-xs font-medium text-[var(--kal-muted)] opacity-70"
          >
            Şifremi Unuttum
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

      <div className="my-5 flex items-center gap-3">
        <span className="h-px flex-1 bg-[var(--kal-border)]" />
        <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--kal-muted)]">
          Yakında
        </span>
        <span className="h-px flex-1 bg-[var(--kal-border)]" />
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        {["Google", "Discord"].map((provider) => (
          <button
            key={provider}
            type="button"
            disabled
            className="h-11 rounded-[14px] border border-[var(--kal-border)] bg-[var(--kal-control)] text-xs font-semibold text-[var(--kal-muted)] opacity-65"
          >
            {provider}
          </button>
        ))}
      </div>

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
