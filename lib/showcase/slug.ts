import { getPrisma } from "@/lib/prisma";
import { createSlugBase } from "@/lib/projects/slug";

export async function createUniqueShowcaseSlug(title: string) {
  const baseSlug = createSlugBase(title);
  const matches = await getPrisma().showcaseEntry.findMany({
    where: {
      OR: [{ slug: baseSlug }, { slug: { startsWith: `${baseSlug}-` } }],
    },
    select: { slug: true },
    take: 100,
  });
  const used = new Set(matches.map((entry) => entry.slug));

  if (!used.has(baseSlug)) return baseSlug;

  for (let suffix = 2; suffix <= 101; suffix += 1) {
    const candidate = `${baseSlug}-${suffix}`;
    if (!used.has(candidate)) return candidate;
  }

  return `${baseSlug}-${crypto.randomUUID().slice(0, 8)}`;
}
