import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Ban,
  ExternalLink,
  FolderKanban,
  Code2,
  MapPin,
  UserMinus,
  UserPlus,
  Users,
} from "lucide-react";
import {
  toggleBlockAction,
  toggleFollowAction,
} from "@/app/app/profil/actions";
import { requireCurrentUser } from "@/lib/auth/current-user";
import { getPrisma } from "@/lib/prisma";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ username: string }>;
}): Promise<Metadata> {
  const { username } = await params;
  return { title: `@${username}` };
}

export default async function PublicProfilePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const currentUser = await requireCurrentUser();
  const { username } = await params;
  const prisma = getPrisma();

  const profile = await prisma.user.findFirst({
    where: {
      username,
      accountStatus: { in: ["ACTIVE", "DEACTIVATION_PENDING"] },
    },
    select: {
      id: true,
      username: true,
      displayName: true,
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
      settings: { select: { profileVisibility: true } },
      projects: {
        where: { visibility: "PUBLIC" },
        orderBy: { updatedAt: "desc" },
        take: 4,
        select: {
          id: true,
          title: true,
          slug: true,
          shortDescription: true,
          engine: true,
        },
      },
      _count: {
        select: {
          projects: { where: { visibility: "PUBLIC" } },
          following: true,
          followers: true,
          projectMemberships: { where: { isActive: true } },
        },
      },
    },
  });

  if (!profile) {
    notFound();
  }

  const isOwnProfile = profile.id === currentUser.id;
  const [viewerBlock, targetBlock, follow] = await Promise.all([
    prisma.userBlock.findUnique({
      where: {
        blockerId_blockedId: {
          blockerId: currentUser.id,
          blockedId: profile.id,
        },
      },
      select: { id: true },
    }),
    prisma.userBlock.findUnique({
      where: {
        blockerId_blockedId: {
          blockerId: profile.id,
          blockedId: currentUser.id,
        },
      },
      select: { id: true },
    }),
    prisma.userFollow.findUnique({
      where: {
        followerId_followingId: {
          followerId: currentUser.id,
          followingId: profile.id,
        },
      },
      select: { id: true },
    }),
  ]);

  const visibility = profile.settings?.profileVisibility ?? "PUBLIC";
  const isPrivate = !isOwnProfile && visibility === "PRIVATE";
  const isBlockedByTarget = !isOwnProfile && Boolean(targetBlock);

  if (isPrivate || isBlockedByTarget) {
    return <PrivateProfileState />;
  }

  return (
    <div className="space-y-6">
      <section className="overflow-hidden rounded-[26px] border border-white/[0.08] bg-white/[0.035]">
        <div
          className="h-40 bg-[radial-gradient(circle_at_15%_5%,rgba(124,58,237,.48),transparent_42%),radial-gradient(circle_at_90%_20%,rgba(37,99,235,.3),transparent_44%),#11121a] bg-cover bg-center sm:h-52"
          style={
            profile.bannerUrl
              ? {
                  backgroundImage: `url(${JSON.stringify(profile.bannerUrl)}), radial-gradient(circle at 20% 20%, rgba(124,58,237,.45), transparent 45%), radial-gradient(circle at 85% 5%, rgba(37,99,235,.28), transparent 42%), linear-gradient(#11121a,#11121a)`,
                }
              : undefined
          }
        />
        <div className="px-5 pb-7 sm:px-7">
          <div className="-mt-14 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <span
              className="flex h-28 w-28 items-center justify-center rounded-[28px] border-4 border-[#0d0e14] bg-violet-600 bg-cover bg-center text-4xl font-black text-white shadow-[0_18px_48px_rgba(0,0,0,.4)]"
              style={
                profile.avatarUrl
                  ? { backgroundImage: `url(${JSON.stringify(profile.avatarUrl)})` }
                  : undefined
              }
            >
              {profile.avatarUrl
                ? null
                : profile.displayName.charAt(0).toLocaleUpperCase("tr-TR")}
            </span>

            {!isOwnProfile ? (
              <div className="flex flex-wrap gap-2">
                <form action={toggleFollowAction}>
                  <input type="hidden" name="targetId" value={profile.id} />
                  <button
                    type="submit"
                    disabled={Boolean(viewerBlock)}
                    className="inline-flex h-11 items-center gap-2 rounded-[14px] bg-violet-600 px-5 text-sm font-semibold text-white transition-[transform,background-color] hover:-translate-y-0.5 hover:bg-violet-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400/70 disabled:cursor-not-allowed disabled:opacity-45 motion-reduce:transform-none"
                  >
                    {follow ? (
                      <UserMinus aria-hidden="true" size={17} />
                    ) : (
                      <UserPlus aria-hidden="true" size={17} />
                    )}
                    {follow ? "Takibi Bırak" : "Takip Et"}
                  </button>
                </form>
                <form action={toggleBlockAction}>
                  <input type="hidden" name="targetId" value={profile.id} />
                  <button
                    type="submit"
                    className="inline-flex h-11 items-center gap-2 rounded-[14px] border border-white/[0.09] bg-white/[0.04] px-4 text-sm font-medium text-zinc-400 transition-colors hover:bg-rose-500/[0.08] hover:text-rose-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400/60"
                  >
                    <Ban aria-hidden="true" size={16} />
                    {viewerBlock ? "Engeli Kaldır" : "Engelle"}
                  </button>
                </form>
              </div>
            ) : (
              <Link
                href="/app/profil"
                className="inline-flex h-11 items-center rounded-[14px] border border-white/[0.09] bg-white/[0.04] px-4 text-sm font-medium text-zinc-300 hover:bg-white/[0.08] hover:text-white"
              >
                Profili Düzenle
              </Link>
            )}
          </div>

          <div className="mt-5">
            <h1 className="text-3xl font-bold tracking-[-0.04em] text-white">
              {profile.displayName}
            </h1>
            <p className="mt-1 text-sm text-zinc-500">
              @{profile.username} · {profile.kalCode}
            </p>
            {profile.location ? (
              <p data-user-content className="mt-3 flex items-center gap-1.5 text-sm text-zinc-400">
                <MapPin aria-hidden="true" size={15} />
                {profile.location}
              </p>
            ) : null}
            <p data-user-content={profile.bio ? "true" : undefined} className="mt-5 max-w-3xl whitespace-pre-line text-sm leading-7 text-zinc-300">
              {profile.bio || "Bu kullanıcı henüz kendinden bahsetmedi."}
            </p>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Metric value={profile._count.projects} label="Proje" />
            <Metric value={profile._count.projectMemberships} label="Takım" />
            <Metric value={profile._count.followers} label="Takipçi" />
            <Metric value={profile._count.following} label="Takip" />
          </div>
        </div>
      </section>

      {viewerBlock ? (
        <div className="rounded-[20px] border border-rose-400/15 bg-rose-500/[0.04] p-5 text-sm text-rose-200">
          Bu kullanıcıyı engellediğin için profil ayrıntıları gizlendi. İçeriği
          görmek için engeli kaldır.
        </div>
      ) : (
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
          <section className="rounded-[22px] border border-white/[0.075] bg-white/[0.03] p-5 sm:p-6">
            <div className="flex items-center gap-2">
              <FolderKanban aria-hidden="true" size={18} className="text-violet-400" />
              <h2 className="font-semibold text-zinc-100">Projeler</h2>
            </div>
            {profile.projects.length > 0 ? (
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {profile.projects.map((project) => (
                  <Link
                    key={project.id}
                    href={`/app/projeler/${project.slug}`}
                    className="rounded-[16px] border border-white/[0.07] bg-black/15 p-4 transition-colors hover:border-violet-400/20 hover:bg-white/[0.035]"
                  >
                    <h3 className="font-medium text-zinc-200">{project.title}</h3>
                    <p className="mt-1 line-clamp-2 text-xs leading-5 text-zinc-500">
                      {project.shortDescription}
                    </p>
                    <span className="mt-3 inline-block text-[10px] font-semibold uppercase tracking-[0.1em] text-violet-400">
                      {project.engine}
                    </span>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="mt-4 text-sm text-zinc-500">
                Henüz herkese açık bir proje bulunmuyor.
              </p>
            )}
          </section>

          <aside className="space-y-4">
            <TagPanel title="Yetenekler" values={profile.skills} />
            <TagPanel title="Kullandığı Araçlar" values={profile.tools} />
            <div className="rounded-[22px] border border-white/[0.075] bg-white/[0.03] p-5">
              <h2 className="font-semibold text-zinc-100">Bağlantılar</h2>
              <div className="mt-3 space-y-2">
                {profile.websiteUrl ? (
                  <ExternalProfileLink href={profile.websiteUrl} label="Kişisel site" />
                ) : null}
                {profile.portfolioUrl ? (
                  <ExternalProfileLink href={profile.portfolioUrl} label="Portföy" />
                ) : null}
                {profile.githubUrl ? (
                  <ExternalProfileLink
                    href={profile.githubUrl}
                    label="GitHub"
                    icon="github"
                  />
                ) : null}
                {!profile.websiteUrl &&
                !profile.portfolioUrl &&
                !profile.githubUrl ? (
                  <p className="text-sm text-zinc-600">Henüz bağlantı eklenmedi.</p>
                ) : null}
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

function Metric({ value, label }: { value: number; label: string }) {
  return (
    <div className="rounded-[15px] border border-white/[0.065] bg-black/15 p-3.5">
      <p className="text-xl font-bold text-white">{value}</p>
      <p className="mt-0.5 text-xs text-zinc-500">{label}</p>
    </div>
  );
}

function TagPanel({ title, values }: { title: string; values: string[] }) {
  return (
    <div className="rounded-[22px] border border-white/[0.075] bg-white/[0.03] p-5">
      <h2 className="font-semibold text-zinc-100">{title}</h2>
      <div className="mt-3 flex flex-wrap gap-2">
        {values.length > 0 ? (
          values.map((value) => (
            <span
              key={value}
              className="rounded-full border border-violet-300/10 bg-violet-500/[0.08] px-2.5 py-1 text-xs text-violet-200"
            >
              {value}
            </span>
          ))
        ) : (
          <p className="text-sm text-zinc-600">Henüz bilgi eklenmedi.</p>
        )}
      </div>
    </div>
  );
}

function ExternalProfileLink({
  href,
  label,
  icon,
}: {
  href: string;
  label: string;
  icon?: "github";
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="flex min-h-10 items-center gap-2 rounded-[12px] px-2.5 text-sm text-zinc-400 transition-colors hover:bg-white/[0.045] hover:text-white"
    >
      {icon === "github" ? (
        <Code2 aria-hidden="true" size={16} />
      ) : (
        <ExternalLink aria-hidden="true" size={16} />
      )}
      {label}
    </a>
  );
}

function PrivateProfileState() {
  return (
    <div className="flex min-h-[420px] flex-col items-center justify-center rounded-[26px] border border-white/[0.075] bg-white/[0.025] px-6 text-center">
      <Users aria-hidden="true" size={30} className="text-zinc-600" />
      <h1 className="mt-4 text-xl font-semibold text-zinc-200">
        Bu profil görüntülenemiyor
      </h1>
      <p className="mt-2 max-w-md text-sm leading-6 text-zinc-500">
        Kullanıcının gizlilik veya engelleme tercihleri nedeniyle profil
        ayrıntıları gösterilmiyor.
      </p>
      <Link
        href="/app/kullanicilar"
        className="mt-5 rounded-[13px] border border-white/[0.09] bg-white/[0.04] px-4 py-2.5 text-sm text-zinc-300 hover:bg-white/[0.08]"
      >
        Kullanıcılara Dön
      </Link>
    </div>
  );
}
