import type { Metadata } from "next";
import ShowcaseForm from "@/components/showcase/ShowcaseForm";
import { requireCurrentUser } from "@/lib/auth/current-user";
import { getPrisma } from "@/lib/prisma";
import { createShowcaseEntryAction } from "../actions";

export const metadata: Metadata = { title: "Tamamlanmış Eser Ekle" };

export default async function NewShowcaseEntryPage() {
  const user = await requireCurrentUser();
  const prisma = getPrisma();
  const [users, projects] = await Promise.all([
    prisma.user.findMany({
      where: {
        id: { not: user.id },
        accountStatus: "ACTIVE",
      },
      orderBy: { displayName: "asc" },
      take: 100,
      select: { id: true, displayName: true, kalCode: true },
    }),
    prisma.project.findMany({
      where: { ownerId: user.id, status: "COMPLETED" },
      orderBy: { updatedAt: "desc" },
      select: { id: true, title: true, kind: true },
    }),
  ]);

  return (
    <div className="mx-auto max-w-[920px]">
      <header className="mb-7">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-violet-400">
          Portföy Vitrini
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-[-0.04em] text-white">
          Tamamlanmış Eser Ekle
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-zinc-500">
          Tamamladığın oyunu veya tasarımı yayınla. Bu kayıtlar ana sayfa
          aramasında ve moderasyon ödül seçiminde kullanılabilir.
        </p>
      </header>
      <ShowcaseForm
        action={createShowcaseEntryAction}
        users={users}
        projects={projects}
      />
    </div>
  );
}
