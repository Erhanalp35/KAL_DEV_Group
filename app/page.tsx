import Navbar from "@/components/layout/Navbar";
import Hero, {
  type LandingHeroStats,
} from "@/components/landing/Hero";
import WhyKalDev from "@/components/landing/WhyKalDev";
import FeaturedAwards from "@/components/landing/FeaturedAwards";
import type { Award } from "@/components/landing/AwardCard";
import { LANDING_AWARD_DEFAULTS } from "@/lib/landing/default-awards";
import { getPrisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const AWARD_META = {
  WEEKLY_GAME: { category: "Haftanın Oyunu", tone: "violet" },
  WEEKLY_DESIGN: { category: "Haftanın Tasarımı", tone: "blue" },
  YEARLY_GAME: { category: "Yılın Oyunu", tone: "gold", prestigious: true },
  YEARLY_DESIGN: {
    category: "Yılın Tasarımı",
    tone: "rose",
    prestigious: true,
  },
} as const;

export default async function Home() {
  const prisma = getPrisma();
  const [
    savedAwards,
    gameProjects,
    activeDevelopers,
    designs,
    liveRoomRows,
  ] =
    await Promise.all([
      prisma.featuredAward.findMany({
        include: {
          participants: {
            orderBy: { position: "asc" },
            include: { user: { select: { displayName: true } } },
          },
          showcaseEntry: {
            include: {
              reactions: { select: { type: true } },
              _count: {
                select: { comments: { where: { deletedAt: null } } },
              },
            },
          },
        },
      }),
      prisma.project.count({
        where: {
          kind: "GAME",
          visibility: "PUBLIC",
          status: { notIn: ["DRAFT", "CANCELLED"] },
        },
      }),
      prisma.user.count({
        where: {
          accountStatus: "ACTIVE",
          emailVerified: { not: null },
        },
      }),
      prisma.showcaseEntry.count({
        where: {
          type: "DESIGN",
          isPublished: true,
        },
      }),
      prisma.$queryRaw<Array<{ count: bigint }>>`
        SELECT COUNT(DISTINCT room.id)::bigint AS count
        FROM "VoiceRoom" AS room
        INNER JOIN "VoiceRoomParticipant" AS participant
          ON participant."roomId" = room.id
        WHERE room."isActive" = true
          AND participant."isActive" = true
          AND participant."lastSeenAt" >= NOW() - INTERVAL '45 seconds'
      `,
    ]);
  const heroStats: LandingHeroStats = {
    gameProjects,
    activeDevelopers,
    designs,
    liveRooms: Number(liveRoomRows[0]?.count ?? 0),
  };
  const savedBySlot = new Map(savedAwards.map((award) => [award.slot, award]));
  const awards: Award[] = LANDING_AWARD_DEFAULTS.map((fallback, index) => {
    const slot = Object.keys(AWARD_META)[index] as keyof typeof AWARD_META;
    const saved = savedBySlot.get(slot);
    if (!saved) return fallback;
    const meta = AWARD_META[slot];
    const reactions = saved.showcaseEntry?.reactions ?? [];
    const likeCount = reactions.filter((item) => item.type === "LIKE").length;
    const dislikeCount = reactions.length - likeCount;
    const rating =
      reactions.length > 0
        ? ((likeCount / reactions.length) * 5).toFixed(1)
        : "0.0";
    return {
      category: meta.category,
      period: saved.period,
      title: saved.title,
      description: saved.description,
      participantCount: saved.participants.length,
      rating,
      likes: String(likeCount),
      dislikes: String(dislikeCount),
      comments: String(saved.showcaseEntry?._count.comments ?? 0),
      tone: meta.tone,
      prestigious: "prestigious" in meta ? meta.prestigious : undefined,
      coverUrl: saved.coverUrl,
      slug: saved.showcaseEntry?.slug,
      avatars: saved.participants.slice(0, 3).map((participant) =>
        participant.user.displayName
          .split(/\s+/)
          .map((part) => part[0])
          .join("")
          .slice(0, 2)
          .toLocaleUpperCase("tr-TR"),
      ),
    };
  });

  return (
    <>
      <Navbar />
      <main>
        <Hero stats={heroStats} />
        <WhyKalDev />
        <FeaturedAwards awards={awards} />
      </main>
    </>
  );
}
