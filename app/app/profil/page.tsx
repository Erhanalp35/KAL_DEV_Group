import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, CalendarDays, FolderKanban, Users } from "lucide-react";
import ProfileEditor from "@/components/profile/ProfileEditor";
import { requireCurrentUser } from "@/lib/auth/current-user";
import { getPrisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Profil",
};

export default async function ProfilePage() {
  const currentUser = await requireCurrentUser();
  const profile = await getPrisma().user.findUniqueOrThrow({
    where: { id: currentUser.id },
    select: {
      displayName: true,
      username: true,
      kalCode: true,
      avatarUrl: true,
      bannerUrl: true,
      bio: true,
      location: true,
      websiteUrl: true,
      portfolioUrl: true,
      githubUrl: true,
      skills: true,
      tools: true,
      createdAt: true,
      _count: {
        select: {
          projects: true,
          following: true,
          followers: true,
          projectMemberships: { where: { isActive: true } },
        },
      },
    },
  });

  return (
    <div className="space-y-7">
      <section className="relative overflow-hidden rounded-[26px] border border-white/[0.08] bg-white/[0.035]">
        <div
          className="h-36 bg-[radial-gradient(circle_at_20%_20%,rgba(124,58,237,.45),transparent_45%),radial-gradient(circle_at_85%_5%,rgba(37,99,235,.28),transparent_42%),#11121a] bg-cover bg-center sm:h-44"
          style={
            profile.bannerUrl
              ? {
                  backgroundImage: `url(${JSON.stringify(profile.bannerUrl)}), radial-gradient(circle at 20% 20%, rgba(124,58,237,.45), transparent 45%), radial-gradient(circle at 85% 5%, rgba(37,99,235,.28), transparent 42%), linear-gradient(#11121a,#11121a)`,
                }
              : undefined
          }
        />
        <div className="relative px-5 pb-6 sm:px-7">
          <div
            className="-mt-12 flex h-24 w-24 items-center justify-center rounded-[24px] border-4 border-[#0d0e14] bg-violet-600 bg-cover bg-center text-3xl font-black text-white shadow-[0_16px_40px_rgba(0,0,0,.35)]"
            style={
              profile.avatarUrl
                ? { backgroundImage: `url(${JSON.stringify(profile.avatarUrl)})` }
                : undefined
            }
          >
            {profile.avatarUrl
              ? null
              : profile.displayName.charAt(0).toLocaleUpperCase("tr-TR")}
          </div>
          <div className="mt-4 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h1 className="text-2xl font-bold tracking-[-0.035em] text-white sm:text-3xl">
                {profile.displayName}
              </h1>
              <p className="mt-1 text-sm text-zinc-500">
                @{profile.username} · {profile.kalCode}
              </p>
            </div>
            <Link
              href={`/app/kullanicilar/${profile.username}`}
              className="inline-flex h-10 w-fit items-center gap-2 rounded-[13px] border border-white/[0.09] bg-white/[0.04] px-4 text-sm font-medium text-zinc-300 transition-colors hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/70"
            >
              Herkese Açık Profili Gör
              <ArrowUpRight aria-hidden="true" size={16} />
            </Link>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Stat icon={FolderKanban} value={profile._count.projects} label="Proje" />
            <Stat icon={Users} value={profile._count.projectMemberships} label="Takım" />
            <Stat icon={Users} value={profile._count.followers} label="Takipçi" />
            <Stat icon={CalendarDays} value={profile._count.following} label="Takip" />
          </div>
        </div>
      </section>

      <section className="rounded-[24px] border border-white/[0.075] bg-white/[0.03] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,.025)] sm:p-7">
        <div className="mb-6">
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-violet-400">
            Profil Düzenleyici
          </p>
          <h2 className="mt-2 text-xl font-semibold text-zinc-100">
            Kendini topluluğa anlat
          </h2>
        </div>
        <ProfileEditor profile={profile} />
      </section>
    </div>
  );
}

function Stat({
  icon: Icon,
  value,
  label,
}: {
  icon: typeof FolderKanban;
  value: number;
  label: string;
}) {
  return (
    <div className="rounded-[15px] border border-white/[0.065] bg-black/15 px-3.5 py-3">
      <Icon aria-hidden="true" size={15} className="text-violet-400" />
      <p className="mt-2 text-lg font-bold text-white">{value}</p>
      <p className="text-[11px] text-zinc-500">{label}</p>
    </div>
  );
}
