import type { Metadata } from "next";
import Navbar from "@/components/layout/Navbar";
import PublicShowcaseGrid from "@/components/showcase/PublicShowcaseGrid";
import { getPrisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Tasarımlar" };

export default async function DesignsPage() {
  const entries = await getPrisma().showcaseEntry.findMany({
    where: { type: "DESIGN", isPublished: true },
    orderBy: { publishedAt: "desc" },
    include: {
      reactions: { select: { type: true } },
      _count: { select: { comments: { where: { deletedAt: null } } } },
    },
  });

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-[var(--kal-background)] px-4 pb-24 pt-40 sm:px-6 sm:pt-44">
        <div className="mx-auto max-w-[1280px]">
          <h1 className="text-4xl font-bold tracking-[-0.04em] text-[var(--kal-text)]">
            Tamamlanmış Tasarımlar
          </h1>
          <p className="mt-3 text-[var(--kal-muted)]">
            Topluluğun tamamlayıp yayınladığı arayüz, konsept, 2D ve 3D
            tasarımları keşfet.
          </p>
          <div className="mt-8">
            {entries.length ? (
              <PublicShowcaseGrid entries={entries} />
            ) : (
              <p className="rounded-[20px] border border-dashed border-[var(--kal-border)] p-10 text-center text-[var(--kal-muted)]">
                Henüz yayınlanmış tasarım bulunmuyor.
              </p>
            )}
          </div>
        </div>
      </main>
    </>
  );
}
