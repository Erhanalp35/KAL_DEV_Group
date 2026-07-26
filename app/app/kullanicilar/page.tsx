import type { Metadata } from "next";
import Link from "next/link";
import { Search, UserRoundSearch } from "lucide-react";
import { requireCurrentUser } from "@/lib/auth/current-user";
import { getPrisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Kullanıcılar",
};

export default async function UsersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const currentUser = await requireCurrentUser();
  const query = (await searchParams).q?.trim().slice(0, 80) ?? "";

  const users = await getPrisma().user.findMany({
    where: {
      id: { not: currentUser.id },
      accountStatus: "ACTIVE",
      OR:
        query.length > 0
          ? [
              { displayName: { contains: query, mode: "insensitive" } },
              { username: { contains: query, mode: "insensitive" } },
              { kalCode: { contains: query, mode: "insensitive" } },
              { skills: { has: query } },
            ]
          : undefined,
      AND: [
        {
          OR: [
            { settings: null },
            {
              settings: {
                profileVisibility: { in: ["PUBLIC", "MEMBERS_ONLY"] },
              },
            },
          ],
        },
        {
          blocksInitiated: {
            none: { blockedId: currentUser.id },
          },
        },
        {
          blocksReceived: {
            none: { blockerId: currentUser.id },
          },
        },
      ],
    },
    orderBy: [{ createdAt: "desc" }],
    take: 24,
    select: {
      id: true,
      username: true,
      displayName: true,
      kalCode: true,
      avatarUrl: true,
      bio: true,
      skills: true,
      _count: { select: { projects: true, followers: true } },
    },
  });

  return (
    <div>
      <header>
        <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-violet-400">
          Topluluk Dizini
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-[-0.04em] text-white">
          Kullanıcıları Keşfet
        </h1>
        <p className="mt-2 text-sm text-zinc-500">
          Geliştirici, tasarımcı ve üretim ortaklarını bul.
        </p>
      </header>

      <form className="relative mt-6 max-w-xl">
        <Search
          aria-hidden="true"
          size={18}
          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500"
        />
        <input
          name="q"
          defaultValue={query}
          placeholder="Ad, kullanıcı adı, KD kodu veya yetenek ara"
          className="h-12 w-full rounded-[15px] border border-white/[0.08] bg-white/[0.035] pl-11 pr-4 text-sm text-white outline-none placeholder:text-zinc-600 focus:border-violet-400/40 focus:ring-4 focus:ring-violet-500/[0.07]"
        />
      </form>

      {users.length > 0 ? (
        <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {users.map((user) => (
            <Link
              key={user.id}
              href={`/app/kullanicilar/${user.username}`}
              className="group rounded-[22px] border border-white/[0.075] bg-white/[0.03] p-5 transition-[transform,border-color,background-color] duration-200 hover:-translate-y-0.5 hover:border-violet-400/25 hover:bg-white/[0.05] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/70 motion-reduce:transform-none"
            >
              <div className="flex items-center gap-3">
                <span
                  className="flex h-12 w-12 items-center justify-center rounded-[16px] border border-violet-300/15 bg-violet-600 bg-cover bg-center font-bold text-white"
                  style={
                    user.avatarUrl
                      ? {
                          backgroundImage: `url(${JSON.stringify(user.avatarUrl)})`,
                        }
                      : undefined
                  }
                >
                  {user.avatarUrl
                    ? null
                    : user.displayName.charAt(0).toLocaleUpperCase("tr-TR")}
                </span>
                <div className="min-w-0">
                  <h2 className="truncate font-semibold text-zinc-100 group-hover:text-white">
                    {user.displayName}
                  </h2>
                  <p className="truncate text-xs text-zinc-500">
                    @{user.username} · {user.kalCode}
                  </p>
                </div>
              </div>
              <p className="mt-4 line-clamp-2 min-h-10 text-sm leading-5 text-zinc-500">
                {user.bio || "Henüz bir profil açıklaması eklenmedi."}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {user.skills.slice(0, 3).map((skill) => (
                  <span
                    key={skill}
                    className="rounded-full border border-white/[0.07] bg-white/[0.035] px-2.5 py-1 text-[10px] font-medium text-zinc-400"
                  >
                    {skill}
                  </span>
                ))}
              </div>
              <p className="mt-4 text-xs text-zinc-600">
                {user._count.projects} proje · {user._count.followers} takipçi
              </p>
            </Link>
          ))}
        </div>
      ) : (
        <div className="mt-8 flex min-h-56 flex-col items-center justify-center rounded-[22px] border border-dashed border-white/[0.09] bg-white/[0.02] px-6 text-center">
          <UserRoundSearch aria-hidden="true" size={28} className="text-zinc-600" />
          <h2 className="mt-3 font-semibold text-zinc-300">
            Eşleşen kullanıcı bulunamadı
          </h2>
          <p className="mt-1 text-sm text-zinc-600">
            Daha kısa veya farklı bir arama deneyebilirsin.
          </p>
        </div>
      )}
    </div>
  );
}

