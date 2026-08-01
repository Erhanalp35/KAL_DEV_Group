import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowUpRight,
  Gamepad2,
  MessageCircle,
  Palette,
  Star,
  ThumbsDown,
  ThumbsUp,
} from "lucide-react";
import { auth } from "@/auth";
import Navbar from "@/components/layout/Navbar";
import { getPrisma } from "@/lib/prisma";
import {
  addShowcaseCommentAction,
  reactToShowcaseAction,
} from "./actions";

export const metadata: Metadata = { title: "Eser Detayı" };

export default async function ShowcaseDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const session = await auth();
  const entry = await getPrisma().showcaseEntry.findFirst({
    where: { slug, isPublished: true },
    include: {
      creator: {
        select: { displayName: true, username: true, avatarUrl: true },
      },
      contributors: {
        orderBy: { position: "asc" },
        include: {
          user: {
            select: {
              id: true,
              displayName: true,
              username: true,
              avatarUrl: true,
            },
          },
        },
      },
      reactions: { select: { userId: true, type: true } },
      comments: {
        where: { deletedAt: null },
        orderBy: { createdAt: "desc" },
        take: 50,
        include: {
          author: {
            select: { displayName: true, username: true, avatarUrl: true },
          },
        },
      },
    },
  });

  if (!entry) notFound();

  const likes = entry.reactions.filter((item) => item.type === "LIKE").length;
  const dislikes = entry.reactions.length - likes;
  const rating =
    entry.reactions.length > 0
      ? ((likes / entry.reactions.length) * 5).toFixed(1)
      : "0.0";
  const currentReaction = entry.reactions.find(
    (item) => item.userId === session?.user?.id,
  )?.type;
  const TypeIcon = entry.type === "GAME" ? Gamepad2 : Palette;

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-[var(--kal-background)] px-4 pb-24 pt-40 sm:px-6 sm:pt-44">
        <article className="mx-auto max-w-[1180px]">
          <div className="overflow-hidden rounded-[26px] border border-[var(--kal-border)] bg-[var(--kal-surface)] shadow-2xl">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={entry.coverUrl}
              alt={`${entry.title} kapak görseli`}
              className="aspect-video max-h-[620px] w-full object-cover"
            />
            <div className="p-5 sm:p-8">
              <span className="inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-500/[0.08] px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-violet-400">
                <TypeIcon size={14} />
                {entry.type === "GAME" ? "Tamamlanmış Oyun" : "Tamamlanmış Tasarım"}
              </span>
              <div className="mt-4 flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                <div className="max-w-3xl">
                  <h1 data-user-content className="text-3xl font-bold tracking-[-0.04em] text-[var(--kal-text)] sm:text-5xl">
                    {entry.title}
                  </h1>
                  <p data-user-content className="mt-3 text-base leading-7 text-[var(--kal-muted)]">
                    {entry.summary}
                  </p>
                </div>
                {entry.demoUrl ? (
                  <Link
                    href={entry.demoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-[15px] bg-violet-600 px-5 text-sm font-semibold text-white hover:bg-violet-500"
                  >
                    Demo Bağlantısını Aç
                    <ArrowUpRight size={17} />
                  </Link>
                ) : null}
              </div>

              <div className="mt-7 grid gap-3 sm:grid-cols-3">
                <ReactionButton
                  entryId={entry.id}
                  slug={entry.slug}
                  type="LIKE"
                  active={currentReaction === "LIKE"}
                  count={likes}
                />
                <ReactionButton
                  entryId={entry.id}
                  slug={entry.slug}
                  type="DISLIKE"
                  active={currentReaction === "DISLIKE"}
                  count={dislikes}
                />
                <div className="flex h-12 items-center justify-center gap-2 rounded-[15px] border border-amber-300/15 bg-amber-300/[0.05] text-sm text-amber-200">
                  <Star className="fill-amber-300 text-amber-300" size={17} />
                  <strong>{rating} / 5</strong>
                  <span className="text-amber-200/60">topluluk puanı</span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_340px]">
            <section className="rounded-[22px] border border-[var(--kal-border)] bg-[var(--kal-surface)] p-5 sm:p-7">
              <h2 className="text-xl font-semibold text-[var(--kal-text)]">
                Eser Hakkında
              </h2>
              <p data-user-content className="mt-4 whitespace-pre-line text-sm leading-7 text-[var(--kal-muted)]">
                {entry.description}
              </p>
            </section>
            <aside className="rounded-[22px] border border-[var(--kal-border)] bg-[var(--kal-surface)] p-5">
              <h2 className="font-semibold text-[var(--kal-text)]">
                Katılımcılar
              </h2>
              <div className="mt-4 space-y-2">
                {entry.contributors.map(({ user }) => (
                  <Link
                    key={user.id}
                    href={`/app/kullanicilar/${user.username}`}
                    className="flex items-center gap-3 rounded-[13px] bg-black/10 p-2.5 text-sm text-[var(--kal-text-soft)] hover:bg-violet-500/[0.08]"
                  >
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-violet-600 text-xs font-bold text-white">
                      {user.displayName.slice(0, 1).toLocaleUpperCase("tr-TR")}
                    </span>
                    {user.displayName}
                  </Link>
                ))}
              </div>
            </aside>
          </div>

          <section className="mt-6 rounded-[22px] border border-[var(--kal-border)] bg-[var(--kal-surface)] p-5 sm:p-7">
            <div className="flex items-center gap-2">
              <MessageCircle className="text-violet-400" size={19} />
              <h2 className="text-xl font-semibold text-[var(--kal-text)]">
                Yorumlar ({entry.comments.length})
              </h2>
            </div>
            {session?.user?.id ? (
              <form action={addShowcaseCommentAction} className="mt-5 flex flex-col gap-2 sm:flex-row">
                <input type="hidden" name="entryId" value={entry.id} />
                <input type="hidden" name="slug" value={entry.slug} />
                <input
                  name="content"
                  required
                  minLength={2}
                  maxLength={1000}
                  placeholder="Eser hakkındaki yorumunu yaz..."
                  className="h-12 min-w-0 flex-1 rounded-[14px] border border-[var(--kal-border)] bg-[var(--kal-control)] px-4 text-sm text-[var(--kal-text)] outline-none focus:border-violet-400/40"
                />
                <button className="h-12 rounded-[14px] bg-violet-600 px-5 text-sm font-semibold text-white">
                  Yorum Yap
                </button>
              </form>
            ) : (
              <Link href="/giris" className="mt-4 inline-block text-sm font-semibold text-violet-400">
                Yorum yapmak için giriş yap
              </Link>
            )}
            <div className="mt-5 space-y-3">
              {entry.comments.map((comment) => (
                <article
                  key={comment.id}
                  className="rounded-[15px] border border-[var(--kal-border)] bg-black/10 p-4"
                >
                  <p className="text-sm font-semibold text-[var(--kal-text)]">
                    {comment.author.displayName}
                  </p>
                  <p data-user-content className="mt-2 text-sm leading-6 text-[var(--kal-muted)]">
                    {comment.content}
                  </p>
                </article>
              ))}
              {!entry.comments.length ? (
                <p className="text-sm text-[var(--kal-muted)]">
                  İlk yorumu sen yapabilirsin.
                </p>
              ) : null}
            </div>
          </section>
        </article>
      </main>
    </>
  );
}

function ReactionButton({
  entryId,
  slug,
  type,
  active,
  count,
}: {
  entryId: string;
  slug: string;
  type: "LIKE" | "DISLIKE";
  active: boolean;
  count: number;
}) {
  const Icon = type === "LIKE" ? ThumbsUp : ThumbsDown;
  return (
    <form action={reactToShowcaseAction}>
      <input type="hidden" name="entryId" value={entryId} />
      <input type="hidden" name="slug" value={slug} />
      <input type="hidden" name="reaction" value={type} />
      <button
        className={`flex h-12 w-full items-center justify-center gap-2 rounded-[15px] border text-sm font-semibold transition ${
          active
            ? "border-violet-400/35 bg-violet-500/[0.14] text-violet-200"
            : "border-[var(--kal-border)] bg-[var(--kal-control)] text-[var(--kal-muted)] hover:text-[var(--kal-text)]"
        }`}
      >
        <Icon size={17} />
        {type === "LIKE" ? "Beğen" : "Beğenme"} · {count}
      </button>
    </form>
  );
}
