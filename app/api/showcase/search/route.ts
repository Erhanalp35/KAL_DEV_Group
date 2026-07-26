import { NextResponse } from "next/server";
import { getPrisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const query = new URL(request.url).searchParams.get("q")?.trim().slice(0, 80);

  if (!query || query.length < 2) {
    return NextResponse.json({ results: [] });
  }

  const entries = await getPrisma().showcaseEntry.findMany({
    where: {
      isPublished: true,
      OR: [
        { title: { contains: query, mode: "insensitive" } },
        { summary: { contains: query, mode: "insensitive" } },
        { description: { contains: query, mode: "insensitive" } },
      ],
    },
    orderBy: { publishedAt: "desc" },
    take: 30,
    select: {
      id: true,
      slug: true,
      title: true,
      summary: true,
      type: true,
      coverUrl: true,
    },
  });

  const normalizedQuery = query.toLocaleLowerCase("tr-TR");
  const results = entries
    .map((entry) => {
      const title = entry.title.toLocaleLowerCase("tr-TR");
      const summary = entry.summary.toLocaleLowerCase("tr-TR");
      const titleIndex = title.indexOf(normalizedQuery);
      const score =
        title === normalizedQuery
          ? 0
          : title.startsWith(normalizedQuery)
            ? 1
            : titleIndex >= 0
              ? 2 + titleIndex / 100
              : 10 + Math.max(0, summary.indexOf(normalizedQuery)) / 100;
      return { entry, score };
    })
    .sort((left, right) => left.score - right.score)
    .slice(0, 8)
    .map(({ entry }) => entry);

  return NextResponse.json({ results });
}
