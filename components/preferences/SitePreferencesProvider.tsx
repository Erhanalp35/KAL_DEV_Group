"use client";

import {
  createContext,
  useCallback,
  useContext,
  useLayoutEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  translateTurkishText,
  type SiteLocale,
} from "@/lib/i18n/translations";

export type SiteTheme = "dark" | "light";

type PreferencesContextValue = {
  locale: SiteLocale;
  theme: SiteTheme;
  setLocale: (locale: SiteLocale) => void;
  setTheme: (theme: SiteTheme) => void;
};

const PreferencesContext = createContext<PreferencesContextValue | null>(null);
const TRANSLATABLE_ATTRIBUTES = [
  "aria-description",
  "aria-label",
  "alt",
  "content",
  "data-tooltip",
  "placeholder",
  "title",
];

function updateElementLanguage(root: ParentNode, locale: SiteLocale) {
  if (locale === "tr") return;

  const elements = [
    ...(root instanceof Element ? [root] : []),
    ...Array.from(root.querySelectorAll("*")),
  ];

  for (const element of elements) {
    if (element.closest("[data-no-translate], [data-user-content], script, style, code, pre")) {
      continue;
    }

    for (const attribute of TRANSLATABLE_ATTRIBUTES) {
      const current = element.getAttribute(attribute);
      if (!current) continue;
      const next = translateTurkishText(current);
      if (current !== next) element.setAttribute(attribute, next);
    }
  }

  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let node = walker.nextNode();
  while (node) {
    const textNode = node as Text;
    const parent = textNode.parentElement;
    if (
      parent &&
      !parent.closest("[data-no-translate], [data-user-content], script, style, code, pre")
    ) {
      const next = translateTurkishText(textNode.nodeValue ?? "");
      if (textNode.nodeValue !== next) textNode.nodeValue = next;
    }
    node = walker.nextNode();
  }
}

function persistPreference(name: string, value: string) {
  document.cookie = `${name}=${value}; path=/; max-age=31536000; samesite=lax`;
  try {
    window.localStorage.setItem(name, value);
  } catch {
    // Cookie persistence remains available when storage is restricted.
  }
}

export default function SitePreferencesProvider({
  children,
  initialLocale,
  initialTheme,
}: {
  children: ReactNode;
  initialLocale: SiteLocale;
  initialTheme: SiteTheme;
}) {
  const [locale, setLocaleState] = useState<SiteLocale>(initialLocale);
  const [theme, setThemeState] = useState<SiteTheme>(initialTheme);

  const setLocale = useCallback((nextLocale: SiteLocale) => {
    setLocaleState(nextLocale);
    persistPreference("kaldev-language", nextLocale);
    window.location.reload();
  }, []);

  const setTheme = useCallback((nextTheme: SiteTheme) => {
    setThemeState(nextTheme);
    document.documentElement.dataset.theme = nextTheme;
    document.documentElement.style.colorScheme = nextTheme;
    persistPreference("kaldev-theme", nextTheme);
  }, []);

  useLayoutEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dataset.locale = locale;
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    updateElementLanguage(document.body, locale);
    document.title =
      locale === "en" ? translateTurkishText(document.title) : document.title;
    document.documentElement.classList.remove("locale-pending");

    let scheduled = false;
    const observer = new MutationObserver((mutations) => {
      if (scheduled) return;
      scheduled = true;
      window.requestAnimationFrame(() => {
        scheduled = false;
        for (const mutation of mutations) {
          if (mutation.type === "characterData" && mutation.target.parentNode) {
            updateElementLanguage(mutation.target.parentNode, locale);
          }
          for (const addedNode of mutation.addedNodes) {
            if (addedNode instanceof Element) updateElementLanguage(addedNode, locale);
            if (addedNode instanceof Text && addedNode.parentNode) {
              updateElementLanguage(addedNode.parentNode, locale);
            }
          }
        }
      });
    });
    observer.observe(document.body, { childList: true, characterData: true, subtree: true });
    return () => observer.disconnect();
  }, [locale, theme]);

  const value = useMemo(
    () => ({ locale, theme, setLocale, setTheme }),
    [locale, theme, setLocale, setTheme],
  );

  return (
    <PreferencesContext.Provider value={value}>
      {children}
    </PreferencesContext.Provider>
  );
}

export function useSitePreferences() {
  const context = useContext(PreferencesContext);
  if (!context) throw new Error("Site preferences provider is missing.");
  return context;
}
