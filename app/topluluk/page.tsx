import type { Metadata } from "next";
import Navbar from "@/components/layout/Navbar";
import CommunityAnnouncements from "@/components/landing/CommunityAnnouncements";
import { getPrisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Topluluk | KAL DEV",
  description:
    "KAL DEV topluluk duyurularını ve resmî paylaşımlarını keşfet.",
};

export default async function CommunityPage() {
  const announcements = await getPrisma().communityPost.findMany({
    where: {
      deletedAt: null,
      author: {
        platformRole: { in: ["MODERATOR", "ADMIN"] },
      },
    },
    orderBy: { createdAt: "desc" },
    take: 50,
    select: {
      id: true,
      content: true,
      imageUrl: true,
      createdAt: true,
      author: {
        select: {
          displayName: true,
          username: true,
          avatarUrl: true,
        },
      },
    },
  });

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-[var(--kal-section-alt)]">
        <header className="px-4 pb-2 pt-36 sm:px-6 sm:pt-44 min-[1100px]:pt-[190px] lg:px-8">
          <div className="mx-auto max-w-[1280px] text-center">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-violet-400">
              Resmî Yayın Akışı
            </p>
            <h1 className="mt-4 text-[clamp(2.4rem,5vw,4.6rem)] font-extrabold leading-[1.02] tracking-[-0.045em] text-[var(--kal-text)]">
              Topluluk
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-sm leading-6 text-[var(--kal-muted)] sm:text-base">
              KAL DEV moderatörlerinin topluluk duyurularını ve resmî
              paylaşımlarını takip et.
            </p>
          </div>
        </header>
        <CommunityAnnouncements announcements={announcements} />
      </main>
    </>
  );
}
