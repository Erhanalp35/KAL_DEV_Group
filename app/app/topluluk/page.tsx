import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Megaphone, ShieldCheck } from "lucide-react";
import { requireCurrentUser } from "@/lib/auth/current-user";
import { getPrisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Topluluk" };

export default async function AppCommunityPage() {
  const user = await requireCurrentUser();
  const posts = await getPrisma().communityPost.findMany({
    where: { deletedAt: null },
    orderBy: { createdAt: "desc" },
    take: 50,
    include: {
      author: {
        select: {
          displayName: true,
          username: true,
          avatarUrl: true,
          platformRole: true,
        },
      },
    },
  });
  const canPublish =
    user.platformRole === "MODERATOR" || user.platformRole === "ADMIN";

  return (
    <div className="mx-auto max-w-4xl">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-violet-400">Resmî Yayın Akışı</p>
          <h1 className="mt-2 text-3xl font-bold tracking-[-0.04em] text-white">Topluluk</h1>
          <p className="mt-2 text-sm leading-6 text-zinc-500">KAL DEV moderatörlerinin duyuru, etkinlik ve topluluk paylaşımları.</p>
        </div>
        {canPublish ? (
          <Link href="/app/moderasyon" className="inline-flex h-10 items-center gap-2 rounded-[13px] bg-violet-600 px-4 text-sm font-semibold text-white">
            <ShieldCheck size={16} /> Yayın Oluştur
          </Link>
        ) : null}
      </header>
      <div className="mt-6 space-y-4">
        {posts.length ? posts.map((post) => (
          <article key={post.id} className="overflow-hidden rounded-[22px] border border-white/[0.075] bg-white/[0.03]">
            <div className="flex items-center gap-3 p-5">
              <span className="flex h-11 w-11 items-center justify-center rounded-[14px] bg-violet-600 bg-cover bg-center font-bold text-white" style={post.author.avatarUrl ? { backgroundImage: `url(${JSON.stringify(post.author.avatarUrl)})` } : undefined}>
                {post.author.avatarUrl ? null : post.author.displayName.charAt(0).toLocaleUpperCase("tr-TR")}
              </span>
              <div>
                <p className="flex items-center gap-1.5 font-semibold text-zinc-100">{post.author.displayName}<ShieldCheck size={13} className="text-violet-400" /></p>
                <p className="text-xs text-zinc-600">@{post.author.username} · {post.createdAt.toLocaleDateString("tr-TR")}</p>
              </div>
            </div>
            <p data-user-content className="whitespace-pre-wrap px-5 pb-5 text-sm leading-7 text-zinc-300">{post.content}</p>
            {post.imageUrl ? (
              <div className="relative aspect-[16/8] border-t border-white/[0.06]">
                <Image src={post.imageUrl} alt="" fill unoptimized className="object-cover" />
              </div>
            ) : null}
          </article>
        )) : (
          <div className="flex min-h-72 flex-col items-center justify-center rounded-[22px] border border-dashed border-white/[0.08] text-center text-zinc-600">
            <Megaphone size={30} /><h2 className="mt-3 font-semibold text-zinc-300">Henüz topluluk yayını yok</h2><p className="mt-1 text-sm">İlk resmî paylaşım burada görünecek.</p>
          </div>
        )}
      </div>
    </div>
  );
}
