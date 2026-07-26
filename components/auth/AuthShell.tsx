import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, Code2, Sparkles } from "lucide-react";

export default function AuthShell({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <main className="relative isolate flex min-h-screen items-center justify-center overflow-hidden bg-[var(--kal-background)] px-4 py-10 sm:px-6">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <span className="absolute -left-56 -top-44 h-[520px] w-[520px] rounded-full bg-violet-700/[0.16] blur-[150px]" />
        <span className="absolute -right-56 bottom-[-180px] h-[520px] w-[520px] rounded-full bg-blue-700/[0.1] blur-[160px]" />
        <span className="absolute inset-0 opacity-[0.035] [background-image:linear-gradient(rgba(139,92,246,.3)_1px,transparent_1px),linear-gradient(90deg,rgba(139,92,246,.3)_1px,transparent_1px)] [background-size:72px_72px]" />
      </div>

      <div className="relative z-10 w-full max-w-[470px]">
        <Link
          href="/"
          className="mb-5 inline-flex items-center gap-2 rounded-xl px-2 py-1.5 text-sm font-medium text-[var(--kal-muted)] transition-colors duration-200 hover:text-[var(--kal-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
        >
          <ArrowLeft aria-hidden="true" size={16} />
          Ana sayfaya dön
        </Link>

        <section className="overflow-hidden rounded-[26px] border border-[var(--kal-border)] bg-[var(--kal-surface-strong)] p-5 shadow-[0_28px_90px_rgba(0,0,0,0.38)] backdrop-blur-2xl sm:p-7">
          <div className="flex items-center gap-3">
            <span className="relative flex h-12 w-12 items-center justify-center rounded-2xl border border-violet-300/15 bg-violet-600 text-xl font-black text-white shadow-[0_10px_30px_rgba(124,58,237,0.28)]">
              K
              <Code2
                aria-hidden="true"
                size={10}
                className="absolute bottom-1.5 right-1.5 text-violet-200"
              />
            </span>
            <div>
              <p className="text-lg font-bold tracking-[0.04em] text-[var(--kal-text)]">
                KAL DEV
              </p>
              <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.12em] text-violet-400">
                <Sparkles aria-hidden="true" size={11} />
                {eyebrow}
              </span>
            </div>
          </div>

          <div className="mt-7">
            <h1 className="text-3xl font-extrabold tracking-[-0.04em] text-[var(--kal-text)] sm:text-[2.15rem]">
              {title}
            </h1>
            <p className="mt-2 text-sm leading-6 text-[var(--kal-muted)]">
              {description}
            </p>
          </div>

          <div className="mt-7">{children}</div>
        </section>
      </div>
    </main>
  );
}
