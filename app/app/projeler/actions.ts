"use server";

import { revalidatePath } from "next/cache";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/auth";
import { Prisma } from "@/generated/prisma/client";
import { getPrisma } from "@/lib/prisma";
import { createUniqueProjectSlug } from "@/lib/projects/slug";
import type {
  ProjectActionState,
  ProjectFormField,
} from "@/lib/projects/types";
import {
  projectFormSchema,
  projectPublicationIntentSchema,
  projectStatusSchema,
} from "@/lib/projects/validation";

const MAX_SLUG_ATTEMPTS = 4;

async function ensureRecruitingRole(
  projectId: string,
  teamSize: number,
  maxTeamSize: number,
) {
  const prisma = getPrisma();
  const existingRoleCount = await prisma.projectRole.count({
    where: { projectId },
  });
  const openings = Math.max(1, maxTeamSize - teamSize);

  if (existingRoleCount === 0) {
    await prisma.projectRole.create({
      data: {
        projectId,
        title: "Ekip Arkadaşı",
        roleType: "OTHER",
        description: "Projeye katkı sağlayacak yeni ekip arkadaşları aranıyor.",
        requirements: "Proje sahibiyle görüşerek uygun rolü birlikte belirleyin.",
        responsibilities: "Proje planına ve üretim sürecine aktif katkı sağlamak.",
        experienceLevel: "ANY",
        workType: "REMOTE",
        commitment: "FLEXIBLE",
        openings,
      },
      select: { id: true },
    });
  }
}

async function requireUserId() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/giris");
  }

  return session.user.id;
}

function readProjectForm(formData: FormData) {
  return {
    title: formData.get("title"),
    shortDescription: formData.get("shortDescription"),
    description: formData.get("description"),
    kind: formData.get("kind"),
    category: formData.get("category"),
    genres: formData.getAll("genres"),
    engine: formData.get("engine"),
    platforms: formData.getAll("platforms"),
    status: formData.get("status"),
    visibility: formData.get("visibility"),
    teamSize: formData.get("teamSize"),
    maxTeamSize: formData.get("maxTeamSize"),
  };
}

function getValidationState(
  result: ReturnType<typeof projectFormSchema.safeParse>,
): ProjectActionState | null {
  if (result.success) {
    return null;
  }

  return {
    message: "Lütfen işaretlenen alanları kontrol edin.",
    fieldErrors: result.error.flatten().fieldErrors as Partial<
      Record<ProjectFormField, string[]>
    >,
  };
}

function isSlugConflict(error: unknown) {
  if (!(error instanceof Prisma.PrismaClientKnownRequestError)) {
    return false;
  }

  const target = error.meta?.target;
  const fields = Array.isArray(target) ? target.map(String) : [String(target)];

  return error.code === "P2002" && fields.some((field) => field === "slug");
}

export async function createProjectAction(
  _previousState: ProjectActionState,
  formData: FormData,
): Promise<ProjectActionState> {
  const ownerId = await requireUserId();
  const parsedInput = projectFormSchema.safeParse(readProjectForm(formData));
  const validationState = getValidationState(parsedInput);

  if (!parsedInput.success || validationState) {
    return (
      validationState ?? {
        message: "Proje bilgileri doğrulanamadı.",
      }
    );
  }

  const prisma = getPrisma();
  let createdSlug = "";

  for (let attempt = 0; attempt < MAX_SLUG_ATTEMPTS; attempt += 1) {
    createdSlug = await createUniqueProjectSlug(parsedInput.data.title);

    try {
      const project = await prisma.project.create({
        data: {
          ...parsedInput.data,
          ownerId,
          slug: createdSlug,
          publishedAt:
            parsedInput.data.visibility === "PUBLIC" &&
            parsedInput.data.status !== "DRAFT"
              ? new Date()
              : null,
        },
        select: { id: true, slug: true },
      });

      createdSlug = project.slug;
      if (parsedInput.data.status === "RECRUITING") {
        await ensureRecruitingRole(
          project.id,
          parsedInput.data.teamSize,
          parsedInput.data.maxTeamSize,
        );
      }
      break;
    } catch (error) {
      if (isSlugConflict(error) && attempt < MAX_SLUG_ATTEMPTS - 1) {
        continue;
      }

      return {
        message:
          "Proje şu anda oluşturulamadı. Lütfen kısa bir süre sonra tekrar deneyin.",
      };
    }
  }

  if (!createdSlug) {
    return {
      message:
        "Proje için benzersiz bir bağlantı oluşturulamadı. Lütfen tekrar deneyin.",
    };
  }

  revalidatePath("/app/projeler");
  redirect(`/app/projeler/${createdSlug}?bildirim=olusturuldu`);
}

export async function updateProjectAction(
  projectId: string,
  _previousState: ProjectActionState,
  formData: FormData,
): Promise<ProjectActionState> {
  const ownerId = await requireUserId();
  const parsedInput = projectFormSchema.safeParse(readProjectForm(formData));
  const validationState = getValidationState(parsedInput);

  if (!parsedInput.success || validationState) {
    return (
      validationState ?? {
        message: "Proje bilgileri doğrulanamadı.",
      }
    );
  }

  const prisma = getPrisma();
  const existingProject = await prisma.project.findFirst({
    where: { id: projectId, ownerId },
    select: { slug: true, publishedAt: true },
  });

  if (!existingProject) {
    notFound();
  }

  try {
    await prisma.project.update({
      where: { id: projectId },
      data: {
        ...parsedInput.data,
        publishedAt:
          parsedInput.data.visibility === "PUBLIC" &&
          !existingProject.publishedAt
            ? new Date()
            : existingProject.publishedAt,
      },
      select: { id: true },
    });
    if (parsedInput.data.status === "RECRUITING") {
      await ensureRecruitingRole(
        projectId,
        parsedInput.data.teamSize,
        parsedInput.data.maxTeamSize,
      );
    }
  } catch {
    return {
      message:
        "Proje değişiklikleri kaydedilemedi. Lütfen tekrar deneyin.",
    };
  }

  revalidatePath("/app/projeler");
  revalidatePath(`/app/projeler/${existingProject.slug}`);
  redirect(
    `/app/projeler/${existingProject.slug}?bildirim=guncellendi`,
  );
}

export async function changeProjectStatusAction(formData: FormData) {
  const ownerId = await requireUserId();
  const projectId = String(formData.get("projectId") ?? "");
  const parsedStatus = projectStatusSchema.safeParse(
    formData.get("nextStatus"),
  );

  if (!projectId || !parsedStatus.success) {
    redirect("/app/projeler?bildirim=islem-basarisiz");
  }

  const prisma = getPrisma();
  const project = await prisma.project.findFirst({
    where: { id: projectId, ownerId },
    select: {
      slug: true,
      visibility: true,
      publishedAt: true,
    },
  });

  if (!project) {
    notFound();
  }

  await prisma.project.update({
    where: { id: projectId },
    data: {
      status: parsedStatus.data,
      publishedAt:
        parsedStatus.data !== "DRAFT" &&
        project.visibility === "PUBLIC" &&
        !project.publishedAt
          ? new Date()
          : project.publishedAt,
    },
    select: { id: true },
  });
  if (parsedStatus.data === "RECRUITING") {
    const projectTeam = await prisma.project.findUniqueOrThrow({
      where: { id: projectId },
      select: { teamSize: true, maxTeamSize: true },
    });
    await ensureRecruitingRole(
      projectId,
      projectTeam.teamSize,
      projectTeam.maxTeamSize,
    );
  }

  revalidatePath("/app/projeler");
  revalidatePath(`/app/projeler/${project.slug}`);
  redirect(`/app/projeler/${project.slug}?bildirim=durum-guncellendi`);
}

export async function changeProjectPublicationAction(formData: FormData) {
  const ownerId = await requireUserId();
  const projectId = String(formData.get("projectId") ?? "");
  const parsedIntent = projectPublicationIntentSchema.safeParse(
    formData.get("intent"),
  );

  if (!projectId || !parsedIntent.success) {
    redirect("/app/projeler?bildirim=islem-basarisiz");
  }

  const prisma = getPrisma();
  const project = await prisma.project.findFirst({
    where: { id: projectId, ownerId },
    select: { slug: true, status: true },
  });

  if (!project) {
    notFound();
  }

  const isPublishing = parsedIntent.data === "publish";

  await prisma.project.update({
    where: { id: projectId },
    data: isPublishing
      ? {
          visibility: "PUBLIC",
          status:
            project.status === "DRAFT" ? "IN_DEVELOPMENT" : project.status,
          publishedAt: new Date(),
        }
      : {
          visibility: "PRIVATE",
          status: "DRAFT",
          publishedAt: null,
        },
    select: { id: true },
  });

  revalidatePath("/app/projeler");
  revalidatePath(`/app/projeler/${project.slug}`);
  redirect(
    `/app/projeler/${project.slug}?bildirim=${
      isPublishing ? "yayinlandi" : "taslaga-alindi"
    }`,
  );
}

export async function deleteProjectAction(formData: FormData) {
  const ownerId = await requireUserId();
  const projectId = String(formData.get("projectId") ?? "");

  if (!projectId) {
    redirect("/app/projeler?bildirim=islem-basarisiz");
  }

  const prisma = getPrisma();
  const project = await prisma.project.findFirst({
    where: { id: projectId, ownerId },
    select: { id: true },
  });

  if (!project) {
    notFound();
  }

  await prisma.project.delete({
    where: { id: project.id },
    select: { id: true },
  });

  revalidatePath("/app/projeler");
  redirect("/app/projeler?bildirim=silindi");
}
