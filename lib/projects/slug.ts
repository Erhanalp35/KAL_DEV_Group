import { getPrisma } from "@/lib/prisma";

const TURKISH_CHARACTERS: Record<string, string> = {
  ç: "c",
  ğ: "g",
  ı: "i",
  ö: "o",
  ş: "s",
  ü: "u",
};

export function createSlugBase(title: string) {
  const transliterated = title
    .trim()
    .toLocaleLowerCase("tr-TR")
    .replace(/[çğıöşü]/g, (character) => TURKISH_CHARACTERS[character]);

  return (
    transliterated
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 100)
      .replace(/-+$/g, "") || "proje"
  );
}

export async function createUniqueProjectSlug(title: string) {
  const prisma = getPrisma();
  const baseSlug = createSlugBase(title);
  const matchingProjects = await prisma.project.findMany({
    where: {
      OR: [{ slug: baseSlug }, { slug: { startsWith: `${baseSlug}-` } }],
    },
    select: { slug: true },
    take: 100,
  });
  const usedSlugs = new Set(matchingProjects.map((project) => project.slug));

  if (!usedSlugs.has(baseSlug)) {
    return baseSlug;
  }

  for (let suffix = 2; suffix <= 101; suffix += 1) {
    const candidate = `${baseSlug}-${suffix}`;

    if (!usedSlugs.has(candidate)) {
      return candidate;
    }
  }

  return `${baseSlug}-${crypto.randomUUID().slice(0, 8)}`;
}
