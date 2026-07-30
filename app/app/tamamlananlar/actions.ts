"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireCurrentUser } from "@/lib/auth/current-user";
import { getPrisma } from "@/lib/prisma";
import { createUniqueShowcaseSlug } from "@/lib/showcase/slug";

export type ShowcaseFormState = {
  message?: string;
};

const showcaseSchema = z.object({
  type: z.enum(["GAME", "DESIGN"]),
  title: z.string().trim().min(3).max(100),
  summary: z.string().trim().min(10).max(220),
  description: z.string().trim().min(30).max(8_000),
  coverUrl: z
    .string()
    .trim()
    .refine(
      (value) =>
        value.startsWith("/uploads/showcase/") ||
        value.startsWith("/api/media/"),
      "Geçerli bir kapak görseli seç.",
    ),
  demoUrl: z
    .string()
    .trim()
    .refine((value) => !value || /^https?:\/\/\S+$/i.test(value)),
  projectId: z.string().trim().optional(),
  contributorIds: z.array(z.string()).max(20),
});

export async function createShowcaseEntryAction(
  _state: ShowcaseFormState,
  formData: FormData,
): Promise<ShowcaseFormState> {
  const user = await requireCurrentUser();
  const parsed = showcaseSchema.safeParse({
    type: formData.get("type"),
    title: formData.get("title"),
    summary: formData.get("summary"),
    description: formData.get("description"),
    coverUrl: formData.get("coverUrl"),
    demoUrl: formData.get("demoUrl"),
    projectId: String(formData.get("projectId") ?? "") || undefined,
    contributorIds: formData.getAll("contributorIds").map(String),
  });

  if (!parsed.success) {
    return {
      message:
        "Bilgileri kontrol et. Kapak görseli yüklemek ve gerekli alanları doldurmak zorunludur.",
    };
  }

  const prisma = getPrisma();
  const project = parsed.data.projectId
    ? await prisma.project.findFirst({
        where: {
          id: parsed.data.projectId,
          ownerId: user.id,
          status: "COMPLETED",
        },
        select: { id: true },
      })
    : null;

  if (parsed.data.projectId && !project) {
    return { message: "Seçilen proje tamamlanmış veya sana ait değil." };
  }

  const allowedUsers = await prisma.user.findMany({
    where: {
      id: { in: Array.from(new Set([user.id, ...parsed.data.contributorIds])) },
      accountStatus: "ACTIVE",
    },
    select: { id: true },
  });
  const contributorIds = Array.from(
    new Set([user.id, ...allowedUsers.map((item) => item.id)]),
  );
  const slug = await createUniqueShowcaseSlug(parsed.data.title);

  const entry = await prisma.showcaseEntry.create({
    data: {
      type: parsed.data.type,
      title: parsed.data.title,
      slug,
      summary: parsed.data.summary,
      description: parsed.data.description,
      coverUrl: parsed.data.coverUrl,
      demoUrl: parsed.data.demoUrl || null,
      creatorId: user.id,
      projectId: project?.id,
      contributors: {
        create: contributorIds.map((userId, position) => ({
          userId,
          position,
        })),
      },
    },
    select: { slug: true },
  });

  revalidatePath("/app/tamamlananlar");
  revalidatePath("/");
  redirect(`/eserler/${entry.slug}`);
}
