"use client";

import { Globe2, Moon, Sun } from "lucide-react";
import { useSitePreferences } from "./SitePreferencesProvider";

export default function PreferenceControls({
  className = "",
  compact = false,
  showTheme = true,
}: {
  className?: string;
  compact?: boolean;
  showTheme?: boolean;
}) {
  const { locale, setLocale, theme, setTheme } = useSitePreferences();
  const controlClass =
    "inline-flex h-10 items-center justify-center gap-2 rounded-[12px] border border-white/[0.07] bg-white/[0.035] px-3 text-[11px] font-semibold text-zinc-400 transition-[border-color,background-color,color] duration-[180ms] hover:border-violet-400/20 hover:bg-white/[0.065] hover:text-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/65";

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <button
        type="button"
        onClick={() => setLocale(locale === "en" ? "tr" : "en")}
        aria-label={locale === "en" ? "Türkçeye geç" : "İngilizceye geç"}
        className={controlClass}
      >
        <Globe2 aria-hidden="true" size={15} />
        <span>{locale.toUpperCase()}</span>
        {!compact ? (
          <span className="hidden text-zinc-600 min-[1180px]:inline">
            {locale === "en" ? "English" : "Türkçe"}
          </span>
        ) : null}
      </button>
      {showTheme ? (
        <button
          type="button"
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          aria-label={theme === "dark" ? "Açık temaya geç" : "Koyu temaya geç"}
          className={`${controlClass} w-10 px-0`}
        >
          {theme === "dark" ? (
            <Moon aria-hidden="true" size={16} />
          ) : (
            <Sun aria-hidden="true" size={16} />
          )}
        </button>
      ) : null}
    </div>
  );
}
