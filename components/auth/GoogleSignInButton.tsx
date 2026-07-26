"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { LoaderCircle } from "lucide-react";

export default function GoogleSignInButton({
  enabled,
}: {
  enabled: boolean;
}) {
  const [isLoading, setIsLoading] = useState(false);

  const handleGoogleSignIn = async () => {
    if (!enabled || isLoading) return;
    setIsLoading(true);

    try {
      await signIn("google", { redirectTo: "/app" });
    } catch {
      setIsLoading(false);
    }
  };

  return (
    <button
      type="button"
      disabled={!enabled || isLoading}
      onClick={() => void handleGoogleSignIn()}
      title={
        enabled
          ? "Google hesabınla devam et"
          : "Google girişi için yapılandırma bekleniyor"
      }
      className="group flex h-12 w-full items-center justify-center gap-3 rounded-[15px] border border-[var(--kal-border)] bg-[var(--kal-control)] px-4 text-sm font-semibold text-[var(--kal-text)] transition-[transform,border-color,background-color] duration-200 hover:-translate-y-0.5 hover:border-violet-400/30 hover:bg-white/[0.07] disabled:cursor-not-allowed disabled:opacity-55 disabled:hover:translate-y-0"
    >
      {isLoading ? (
        <LoaderCircle
          aria-hidden="true"
          size={18}
          className="animate-spin text-violet-400"
        />
      ) : (
        <span
          aria-hidden="true"
          className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-[13px] font-black text-[#4285f4] shadow-sm"
        >
          G
        </span>
      )}
      {enabled ? "Google ile devam et" : "Google yapılandırması bekleniyor"}
    </button>
  );
}
