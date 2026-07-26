import type { Metadata } from "next";
import Navbar from "@/components/layout/Navbar";
import CommunityFeed from "@/components/landing/CommunityFeed";
import { getCurrentUser } from "@/lib/auth/current-user";

export const metadata: Metadata = {
  title: "Topluluk | KAL DEV",
  description:
    "Oyunları, tasarımları, geliştirme günlüklerini ve duyuruları keşfet.",
};

export default async function CommunityPage() {
  const user = await getCurrentUser();
  const communityHref = user ? "/app/topluluk" : "/giris";
  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-[var(--kal-section-alt)]">
        <header className="px-4 pb-2 pt-36 sm:px-6 sm:pt-44 min-[1100px]:pt-[190px] lg:px-8">
          <div className="mx-auto max-w-[1280px] text-center">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-violet-400">
              Topluluk Akışı
            </p>
            <h1 className="mt-4 text-[clamp(2.4rem,5vw,4.6rem)] font-extrabold leading-[1.02] tracking-[-0.045em] text-[var(--kal-text)]">
              Topluluk
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-sm leading-6 text-[var(--kal-muted)] sm:text-base">
              Oyunları, tasarımları, geliştirme günlüklerini ve duyuruları
              keşfet.
            </p>
          </div>
        </header>
        <CommunityFeed pageMode ctaHref={communityHref} />
      </main>
    </>
  );
}
