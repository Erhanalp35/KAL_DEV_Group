import Navbar from "@/components/layout/Navbar";
import Hero from "@/components/landing/Hero";
import WhyKalDev from "@/components/landing/WhyKalDev";
import FeaturedAwards from "@/components/landing/FeaturedAwards";
import type { Award } from "@/components/landing/AwardCard";
import { LANDING_AWARD_DEFAULTS } from "@/lib/landing/default-awards";
import { getPrisma } from "@/lib/prisma";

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
  const savedAwards = await getPrisma().featuredAward.findMany({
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
  });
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
        <Hero />
        <WhyKalDev />
        <FeaturedAwards awards={awards} />
      </main>
    </>
  );
}
