"use client";

import { useMemo, useState } from "react";
import { Search, Users } from "lucide-react";
import { updateFeaturedAwardAction } from "@/app/app/moderasyon/actions";

type Entry = {
  id: string;
  title: string;
  summary: string;
  type: "GAME" | "DESIGN";
  coverUrl: string;
  contributorCount: number;
};

type AwardValue = {
  slot: string;
  showcaseEntryId: string | null;
  period: string;
};

const SLOTS = [
  { slot: "WEEKLY_GAME", label: "Haftanın Oyunu", type: "GAME" },
  { slot: "WEEKLY_DESIGN", label: "Haftanın Tasarımı", type: "DESIGN" },
  { slot: "YEARLY_GAME", label: "Yılın Oyunu", type: "GAME" },
  { slot: "YEARLY_DESIGN", label: "Yılın Tasarımı", type: "DESIGN" },
] as const;

export default function AwardSelectionManager({
  entries,
  awards,
}: {
  entries: Entry[];
  awards: AwardValue[];
}) {
  return (
    <div className="grid gap-4 xl:grid-cols-2">
      {SLOTS.map((slot) => (
        <AwardSlot
          key={slot.slot}
          slot={slot}
          entries={entries.filter((entry) => entry.type === slot.type)}
          award={awards.find((award) => award.slot === slot.slot)}
        />
      ))}
    </div>
  );
}

function AwardSlot({
  slot,
  entries,
  award,
}: {
  slot: (typeof SLOTS)[number];
  entries: Entry[];
  award?: AwardValue;
}) {
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState(award?.showcaseEntryId ?? "");
  const filtered = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase("tr-TR");
    if (!normalized) return entries.slice(0, 8);
    return entries
      .filter((entry) =>
        `${entry.title} ${entry.summary}`
          .toLocaleLowerCase("tr-TR")
          .includes(normalized),
      )
      .slice(0, 8);
  }, [entries, query]);
  const selected = entries.find((entry) => entry.id === selectedId);

  return (
    <form
      action={updateFeaturedAwardAction}
      className="space-y-3 rounded-[18px] border border-white/[0.07] bg-black/15 p-4"
    >
      <input type="hidden" name="slot" value={slot.slot} />
      <input type="hidden" name="showcaseEntryId" value={selectedId} />
      <h3 className="font-semibold text-zinc-200">{slot.label}</h3>
      <label className="relative block">
        <Search
          aria-hidden="true"
          size={15}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-600"
        />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={`${slot.type === "GAME" ? "Oyun" : "Tasarım"} ara...`}
          className="h-10 w-full rounded-[12px] border border-white/[0.08] bg-[#0d0e14] pl-9 pr-3 text-sm text-zinc-100 outline-none placeholder:text-zinc-600 focus:border-violet-400/40"
        />
      </label>
      <div className="max-h-52 space-y-2 overflow-y-auto">
        {filtered.map((entry) => (
          <button
            key={entry.id}
            type="button"
            onClick={() => setSelectedId(entry.id)}
            className={`flex w-full items-center gap-3 rounded-[13px] border p-2.5 text-left transition ${
              selectedId === entry.id
                ? "border-violet-400/35 bg-violet-500/[0.1]"
                : "border-white/[0.06] bg-white/[0.025] hover:bg-white/[0.05]"
            }`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={entry.coverUrl}
              alt=""
              className="aspect-video h-12 rounded-[9px] object-cover"
            />
            <span className="min-w-0">
              <span data-user-content className="block truncate text-sm font-semibold text-zinc-200">
                {entry.title}
              </span>
              <span className="mt-0.5 inline-flex items-center gap-1 text-[10px] text-zinc-500">
                <Users size={11} />
                {entry.contributorCount} katılımcı
              </span>
            </span>
          </button>
        ))}
        {!filtered.length ? (
          <p className="rounded-[12px] border border-dashed border-white/[0.08] p-4 text-center text-xs text-zinc-600">
            Eşleşen tamamlanmış eser bulunamadı.
          </p>
        ) : null}
      </div>
      <input
        name="period"
        required
        defaultValue={award?.period}
        placeholder="2026 veya Hafta 31"
        className="h-10 w-full rounded-[12px] border border-white/[0.08] bg-[#0d0e14] px-3 text-sm text-zinc-100 outline-none placeholder:text-zinc-600 focus:border-violet-400/40"
      />
      {selected ? (
        <p className="line-clamp-2 text-xs leading-5 text-zinc-500">
          Seçili: <strong className="text-zinc-300">{selected.title}</strong>.
          Kapak, açıklama ve katılımcılar bu eserden otomatik alınacak.
        </p>
      ) : null}
      <button
        disabled={!selectedId}
        className="h-10 rounded-[12px] border border-violet-400/25 bg-violet-500/[0.1] px-4 text-sm font-semibold text-violet-200 hover:bg-violet-500/[0.16] disabled:cursor-not-allowed disabled:opacity-40"
      >
        Vitrini Kaydet
      </button>
    </form>
  );
}
