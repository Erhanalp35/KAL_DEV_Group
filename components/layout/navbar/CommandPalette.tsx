"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Gamepad2,
  Mic2,
  Palette,
  Search,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";

type CommandPaletteProps = {
  isOpen: boolean;
  onClose: () => void;
  showQuickAccess?: boolean;
};

type CommandItem = {
  title: string;
  description: string;
  icon: LucideIcon;
  href: string;
};

const QUICK_ACCESS_ITEMS: CommandItem[] = [
  {
    title: "Oyunları Keşfet",
    description: "Topluluğun geliştirdiği oyunlar",
    icon: Gamepad2,
    href: "/oyunlar",
  },
  {
    title: "Tasarımları Keşfet",
    description: "UI, 3D ve konsept çalışmaları",
    icon: Palette,
    href: "/tasarimlar",
  },
  {
    title: "Topluluğa Git",
    description: "Geliştiricilerle bağlantı kur",
    icon: Users,
    href: "/topluluk",
  },
  {
    title: "Sesli Odaları Gör",
    description: "Canlı sohbetlere katıl",
    icon: Mic2,
    href: "/sesli-odalar",
  },
];

type SearchResult = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  type: "GAME" | "DESIGN";
  coverUrl: string;
};

function CommandGroup({
  id,
  title,
  items,
  onSelect,
}: {
  id: string;
  title: string;
  items: CommandItem[];
  onSelect: (href: string) => void;
}) {
  return (
    <section aria-labelledby={id}>
      <h3
        id={id}
        className="mb-2 px-2 text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--kal-muted)]"
      >
        {title}
      </h3>
      <div className="grid gap-1">
        {items.map((item) => {
          const Icon = item.icon;

          return (
            <button
              key={item.title}
              type="button"
              onClick={() => onSelect(item.href)}
              className="group flex min-h-[54px] w-full items-center gap-3 rounded-2xl px-3 text-left transition-colors duration-200 ease-out hover:bg-[var(--kal-control-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-violet-500/55"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--kal-border)] bg-[var(--kal-control)] text-violet-400">
                <Icon aria-hidden="true" size={17} />
              </span>
              <span className="min-w-0">
                <span className="block truncate text-sm font-medium text-[var(--kal-text)]">
                  {item.title}
                </span>
                <span className="mt-0.5 block truncate text-xs text-[var(--kal-muted)]">
                  {item.description}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

export default function CommandPalette({
  isOpen,
  onClose,
  showQuickAccess = true,
}: CommandPaletteProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    const normalized = query.trim();
    if (!isOpen || normalized.length < 2) {
      return;
    }

    const controller = new AbortController();
    const timeout = window.setTimeout(async () => {
      setIsSearching(true);
      try {
        const response = await fetch(
          `/api/showcase/search?q=${encodeURIComponent(normalized)}`,
          { signal: controller.signal },
        );
        const data = (await response.json()) as { results?: SearchResult[] };
        setResults(data.results ?? []);
      } catch {
        if (!controller.signal.aborted) setResults([]);
      } finally {
        if (!controller.signal.aborted) setIsSearching(false);
      }
    }, 180);

    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [isOpen, query]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    const focusFrame = window.requestAnimationFrame(() => {
      inputRef.current?.focus();
    });

    document.body.style.overflow = "hidden";

    return () => {
      window.cancelAnimationFrame(focusFrame);
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  if (!isOpen) {
    return null;
  }

  const navigate = (href: string) => {
    onClose();
    setQuery("");
    router.push(href);
  };

  return (
    <div
      className="kal-command-overlay fixed inset-0 z-[100] flex items-start justify-center bg-black/55 px-3 pt-[10vh] backdrop-blur-md sm:px-6 sm:pt-[14vh]"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="command-palette-title"
        className="kal-command-panel w-full max-w-[680px] overflow-hidden rounded-[22px] border border-[var(--kal-border)] bg-[var(--kal-surface-strong)] shadow-[0_30px_90px_rgba(0,0,0,0.45)] backdrop-blur-2xl"
      >
        <h2 id="command-palette-title" className="sr-only">
          KAL DEV komut araması
        </h2>

        <div className="flex items-center gap-3 border-b border-[var(--kal-border)] px-4 py-3.5 sm:px-5">
          <Search
            aria-hidden="true"
            size={20}
            className="shrink-0 text-violet-400"
          />
          <input
            ref={inputRef}
            type="search"
            autoComplete="off"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Tamamlanmış oyun veya tasarım ara..."
            aria-label="KAL DEV içinde ara"
            className="h-10 min-w-0 flex-1 bg-transparent text-[15px] text-[var(--kal-text)] outline-none placeholder:text-[var(--kal-muted)]"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Komut paletini kapat"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--kal-control)] text-[var(--kal-muted)] transition-colors duration-200 hover:bg-[var(--kal-control-hover)] hover:text-[var(--kal-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/60"
          >
            <X aria-hidden="true" size={17} />
          </button>
        </div>

        <div className="max-h-[min(560px,65vh)] overflow-y-auto p-3 sm:p-4">
          {query.trim().length >= 2 ? (
            <section aria-labelledby="search-results-title">
              <h3
                id="search-results-title"
                className="mb-2 px-2 text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--kal-muted)]"
              >
                {isSearching ? "Aranıyor..." : "En Yakın Sonuçlar"}
              </h3>
              <div className="grid gap-1">
                {results.map((result) => (
                  <button
                    key={result.id}
                    type="button"
                    onClick={() => navigate(`/eserler/${result.slug}`)}
                    className="flex min-h-[64px] w-full items-center gap-3 rounded-2xl px-3 text-left transition-colors hover:bg-[var(--kal-control-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/55"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={result.coverUrl}
                      alt=""
                      className="aspect-video h-11 rounded-[9px] object-cover"
                    />
                    <span className="min-w-0 flex-1">
                      <span data-user-content className="block truncate text-sm font-semibold text-[var(--kal-text)]">
                        {result.title}
                      </span>
                      <span className="mt-0.5 block truncate text-xs text-[var(--kal-muted)]">
                        {result.type === "GAME" ? "Oyun" : "Tasarım"} ·{" "}
                        {result.summary}
                      </span>
                    </span>
                  </button>
                ))}
                {!isSearching && !results.length ? (
                  <p className="rounded-2xl border border-dashed border-[var(--kal-border)] p-6 text-center text-sm text-[var(--kal-muted)]">
                    Kaydedilmiş oyun veya tasarım bulunamadı.
                  </p>
                ) : null}
              </div>
            </section>
          ) : showQuickAccess ? (
            <CommandGroup
              id="quick-access-title"
              title="Hızlı Erişim"
              items={QUICK_ACCESS_ITEMS}
              onSelect={navigate}
            />
          ) : (
            <div className="flex min-h-40 flex-col items-center justify-center rounded-[18px] border border-dashed border-[var(--kal-border)] px-5 text-center">
              <Search
                aria-hidden="true"
                size={24}
                className="text-violet-400"
              />
              <p className="mt-3 text-sm font-semibold text-[var(--kal-text)]">
                Tamamlanan eserlerde ara
              </p>
              <p className="mt-1 max-w-sm text-xs leading-5 text-[var(--kal-muted)]">
                Yayımlanmış bir oyun veya tasarımın adından en az iki karakter
                yaz.
              </p>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-[var(--kal-border)] px-4 py-2.5 text-[10px] font-medium text-[var(--kal-muted)] sm:px-5">
          <span>Gezinmek için klavyeni kullan</span>
          <span className="rounded-md border border-[var(--kal-border)] bg-[var(--kal-key)] px-1.5 py-1 font-mono">
            ESC
          </span>
        </div>
      </section>
    </div>
  );
}
