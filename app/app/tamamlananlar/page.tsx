import type { Metadata } from "next";
import Link from "next/link";
import { Gamepad2, Palette, Plus } from "lucide-react";
import { requireCurrentUser } from "@/lib/auth/current-user";
import { getPrisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Tamamlananlar" };

export default async function CompletedShowcasePage() {
  const user = await requireCurrentUser();
  const entries = await getPrisma().showcaseEntry.findMany({
    where: { creatorId: user.id },
    orderBy: { updatedAt: "desc" },
    include: {
      _count: { select: { reactions: true, comments: true, contributors: true } },
    },
  });

  return (
    <div className="space-y-7">
      <header className="flex flex-col gap-4 rounded-[24px] border border-white/[0.07] bg-white/[0.03] p-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-violet-400">
            Yayınlanan Eserler
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-[-0.04em] text-white">
            Tamamlananlar
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-zinc-500">
            Geliştirme projelerinden ayrı olarak bitmiş oyunlarını ve
            tasarımlarını burada yayınla.
          </p>
        </div>
        <Link
          href="/app/tamamlananlar/yeni"
          className="inline-flex h-11 items-center justify-center gap-2 rounded-[14px] bg-violet-600 px-5 text-sm font-semibold text-white hover:bg-violet-500"
        >
          <Plus size={17} />
          Yeni Eser Ekle
        </Link>
      </header>

      {entries.length ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {entries.map((entry) => {
            const Icon = entry.type === "GAME" ? Gamepad2 : Palette;
            return (
              <Link
                key={entry.id}
                href={`/eserler/${entry.slug}`}
                className="group overflow-hidden rounded-[20px] border border-white/[0.08] bg-white/[0.03] transition hover:-translate-y-0.5 hover:border-violet-400/25"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={entry.coverUrl}
                  alt=""
                  className="aspect-video w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                />
                <div className="p-4">
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-violet-400">
                    <Icon size={13} />
                    {entry.type === "GAME" ? "Oyun" : "Tasarım"}
                  </span>
                  <h2 data-user-content className="mt-2 text-lg font-semibold text-white">
                    {entry.title}
                  </h2>
                  <p data-user-content className="mt-1 line-clamp-2 text-xs leading-5 text-zinc-500">
                    {entry.summary}
                  </p>
                  <p className="mt-3 text-[11px] text-zinc-600">
                    {entry._count.contributors} katılımcı ·{" "}
                    {entry._count.reactions} oy · {entry._count.comments} yorum
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      ) : (
        <div className="rounded-[22px] border border-dashed border-white/[0.1] p-10 text-center text-sm text-zinc-500">
          Henüz tamamlanmış oyun veya tasarım yayınlamadın.
        </div>
      )}
    </div>
  );
}
