"use server";

import { revalidatePath } from "next/cache";
import { notFound, redirect } from "next/navigation";
import { Prisma } from "@/generated/prisma/client";
import { getPrisma } from "@/lib/prisma";
import { createNotification } from "@/lib/notifications/service";
import { getProjectManagementAccess } from "@/lib/team/permissions";
import type {
  ApplicationActionState,
  ApplicationFormField,
  TeamRoleActionState,
  TeamRoleFormField,
} from "@/lib/team/types";
import {
  applicationFormSchema,
  teamEntityIdSchema,
  teamRoleFormSchema,
} from "@/lib/team/validation";
import { requireAuthenticatedUserId } from "@/lib/team/permissions";

const MAX_TRANSACTION_ATTEMPTS = 3;

class TeamDomainError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "TeamDomainError";
  }
}

function readTeamRoleForm(formData: FormData) {
  return {
    title: formData.get("title"),
    roleType: formData.get("roleType"),
    description: formData.get("description"),
    responsibilities: formData.get("responsibilities"),
    requirements: formData.get("requirements"),
    experienceLevel: formData.get("experienceLevel"),
    workType: formData.get("workType"),
    commitment: formData.get("commitment"),
    openings: formData.get("openings"),
  };
}

function readApplicationForm(formData: FormData) {
  return {
    message: formData.get("message"),
    experienceSummary: formData.get("experienceSummary"),
    portfolioUrl: formData.get("portfolioUrl"),
  };
}

function getTeamRoleValidationState(
  result: ReturnType<typeof teamRoleFormSchema.safeParse>,
): TeamRoleActionState | null {
  if (result.success) {
    return null;
  }

  return {
    message: "Lütfen işaretlenen alanları kontrol edin.",
    fieldErrors: result.error.flatten().fieldErrors as Partial<
      Record<TeamRoleFormField, string[]>
    >,
  };
}

function getApplicationValidationState(
  result: ReturnType<typeof applicationFormSchema.safeParse>,
): ApplicationActionState | null {
  if (result.success) {
    return null;
  }

  return {
    message: "Lütfen başvuru bilgilerini kontrol edin.",
    fieldErrors: result.error.flatten().fieldErrors as Partial<
      Record<ApplicationFormField, string[]>
    >,
  };
}

function revalidateTeamPaths(slug: string, roleId?: string) {
  revalidatePath("/app/ekip-bul");
  revalidatePath("/app/basvurularim");
  revalidatePath(`/app/projeler/${slug}`);
  revalidatePath(`/app/projeler/${slug}/ekip`);
  revalidatePath(`/app/projeler/${slug}/basvurular`);

  if (roleId) {
    revalidatePath(`/app/ekip-bul/${roleId}`);
  }
}

function isRetryableTransactionError(error: unknown) {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2034"
  );
}

async function runSerializableTransaction<T>(
  callback: (transaction: Prisma.TransactionClient) => Promise<T>,
) {
  const prisma = getPrisma();

  for (let attempt = 0; attempt < MAX_TRANSACTION_ATTEMPTS; attempt += 1) {
    try {
      return await prisma.$transaction(callback, {
        isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
      });
    } catch (error) {
      if (
        isRetryableTransactionError(error) &&
        attempt < MAX_TRANSACTION_ATTEMPTS - 1
      ) {
        continue;
      }

      throw error;
    }
  }

  throw new TeamDomainError(
    "İşlem aynı anda yapılan başka bir değişiklik nedeniyle tamamlanamadı.",
  );
}

export async function createTeamRoleAction(
  projectSlug: string,
  _previousState: TeamRoleActionState,
  formData: FormData,
): Promise<TeamRoleActionState> {
  const userId = await requireAuthenticatedUserId();
  const parsedInput = teamRoleFormSchema.safeParse(readTeamRoleForm(formData));
  const validationState = getTeamRoleValidationState(parsedInput);

  if (!parsedInput.success || validationState) {
    return validationState ?? { message: "Rol bilgileri doğrulanamadı." };
  }

  const access = await getProjectManagementAccess(projectSlug, userId);

  if (!access) {
    notFound();
  }

  try {
    await getPrisma().projectRole.create({
      data: {
        ...parsedInput.data,
        projectId: access.id,
      },
      select: { id: true },
    });
  } catch {
    return {
      message:
        "Rol şu anda oluşturulamadı. Lütfen kısa bir süre sonra tekrar deneyin.",
    };
  }

  revalidateTeamPaths(access.slug);
  redirect(`/app/projeler/${access.slug}/ekip?bildirim=rol-olusturuldu`);
}

export async function updateTeamRoleAction(
  projectSlug: string,
  roleId: string,
  _previousState: TeamRoleActionState,
  formData: FormData,
): Promise<TeamRoleActionState> {
  const userId = await requireAuthenticatedUserId();
  const parsedInput = teamRoleFormSchema.safeParse(readTeamRoleForm(formData));
  const validationState = getTeamRoleValidationState(parsedInput);

  if (!parsedInput.success || validationState) {
    return validationState ?? { message: "Rol bilgileri doğrulanamadı." };
  }

  const parsedRoleId = teamEntityIdSchema.safeParse(roleId);

  if (!parsedRoleId.success) {
    notFound();
  }

  const access = await getProjectManagementAccess(projectSlug, userId);

  if (!access) {
    notFound();
  }

  const role = await getPrisma().projectRole.findFirst({
    where: { id: parsedRoleId.data, projectId: access.id },
    select: {
      id: true,
      filledOpenings: true,
      isOpen: true,
      closedByCapacity: true,
    },
  });

  if (!role) {
    notFound();
  }

  if (parsedInput.data.openings < role.filledOpenings) {
    return {
      message: "Kontenjan aktif takım üyesi sayısından küçük olamaz.",
      fieldErrors: {
        openings: [
          `Kontenjan en az ${role.filledOpenings} kişi olmalıdır.`,
        ],
      },
    };
  }

  const shouldReopen =
    role.closedByCapacity &&
    parsedInput.data.openings > role.filledOpenings;
  const shouldCloseByCapacity =
    role.isOpen &&
    parsedInput.data.openings === role.filledOpenings;

  try {
    await getPrisma().projectRole.update({
      where: { id: role.id },
      data: {
        ...parsedInput.data,
        ...(shouldReopen
          ? {
              isOpen: true,
              closedAt: null,
              closedByCapacity: false,
            }
          : shouldCloseByCapacity
            ? {
                isOpen: false,
                closedAt: new Date(),
                closedByCapacity: true,
              }
            : {}),
      },
      select: { id: true },
    });
  } catch {
    return {
      message:
        "Rol değişiklikleri kaydedilemedi. Lütfen tekrar deneyin.",
    };
  }

  revalidateTeamPaths(access.slug, role.id);
  redirect(`/app/projeler/${access.slug}/ekip?bildirim=rol-guncellendi`);
}

export async function closeTeamRoleAction(formData: FormData) {
  const userId = await requireAuthenticatedUserId();
  const projectSlug = String(formData.get("projectSlug") ?? "");
  const parsedRoleId = teamEntityIdSchema.safeParse(formData.get("roleId"));
  const access = await getProjectManagementAccess(projectSlug, userId);

  if (!parsedRoleId.success || !access) {
    notFound();
  }

  const result = await getPrisma().projectRole.updateMany({
    where: {
      id: parsedRoleId.data,
      projectId: access.id,
      isOpen: true,
    },
    data: {
      isOpen: false,
      closedAt: new Date(),
      closedByCapacity: false,
    },
  });

  if (result.count === 0) {
    redirect(
      `/app/projeler/${access.slug}/ekip?bildirim=islem-basarisiz`,
    );
  }

  revalidateTeamPaths(access.slug, parsedRoleId.data);
  redirect(`/app/projeler/${access.slug}/ekip?bildirim=rol-kapatildi`);
}

export async function submitApplicationAction(
  roleId: string,
  _previousState: ApplicationActionState,
  formData: FormData,
): Promise<ApplicationActionState> {
  const applicantId = await requireAuthenticatedUserId();
  const parsedRoleId = teamEntityIdSchema.safeParse(roleId);
  const parsedInput = applicationFormSchema.safeParse(
    readApplicationForm(formData),
  );
  const validationState = getApplicationValidationState(parsedInput);

  if (!parsedRoleId.success) {
    return { message: "İlan bulunamadı." };
  }

  if (!parsedInput.success || validationState) {
    return (
      validationState ?? { message: "Başvuru bilgileri doğrulanamadı." }
    );
  }

  const prisma = getPrisma();
  let projectSlug = "";

  try {
    const result = await prisma.$transaction(async (transaction) => {
      const role = await transaction.projectRole.findUnique({
        where: { id: parsedRoleId.data },
        select: {
          id: true,
          title: true,
          isOpen: true,
          openings: true,
          filledOpenings: true,
          project: {
            select: {
              id: true,
              title: true,
              slug: true,
              ownerId: true,
              visibility: true,
            },
          },
        },
      });

      if (!role || role.project.visibility !== "PUBLIC") {
        throw new TeamDomainError("Bu ilan başvuruya açık değil.");
      }

      if (!role.isOpen || role.filledOpenings >= role.openings) {
        throw new TeamDomainError(
          "Bu ilan artık başvuru kabul etmiyor.",
        );
      }

      if (role.project.ownerId === applicantId) {
        throw new TeamDomainError("Kendi proje ilanına başvuramazsın.");
      }

      const [activeMembership, pendingApplication] = await Promise.all([
        transaction.projectMember.findFirst({
          where: {
            projectId: role.project.id,
            userId: applicantId,
            isActive: true,
          },
          select: { id: true },
        }),
        transaction.projectApplication.findFirst({
          where: {
            roleId: role.id,
            applicantId,
            status: "PENDING",
          },
          select: { id: true },
        }),
      ]);

      if (activeMembership) {
        throw new TeamDomainError(
          "Bu projenin zaten aktif takım üyesisin.",
        );
      }

      if (pendingApplication) {
        throw new TeamDomainError(
          "Bu rol için zaten bekleyen bir başvurun bulunuyor.",
        );
      }

      const application = await transaction.projectApplication.create({
        data: {
          roleId: role.id,
          applicantId,
          message: parsedInput.data.message,
          experienceSummary: parsedInput.data.experienceSummary,
          portfolioUrl: parsedInput.data.portfolioUrl || null,
        },
        select: { id: true },
      });

      await createNotification({
        recipientId: role.project.ownerId,
        actorId: applicantId,
        type: "APPLICATION_RECEIVED",
        title: "Yeni ekip başvurusu",
        body: `${role.project.title} projesindeki ${role.title} rolüne yeni bir başvuru geldi.`,
        href: `/app/projeler/${role.project.slug}/basvurular`,
        idempotencyKey: `application-received:${application.id}`,
        transaction,
      });

      return { projectSlug: role.project.slug };
    });
    projectSlug = result.projectSlug;
  } catch (error) {
    if (error instanceof TeamDomainError) {
      return { message: error.message };
    }

    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return {
        message: "Bu rol için zaten bekleyen bir başvurun bulunuyor.",
      };
    }

    return {
      message:
        "Başvurun şu anda gönderilemedi. Lütfen kısa bir süre sonra tekrar dene.",
    };
  }

  revalidateTeamPaths(projectSlug, parsedRoleId.data);
  redirect(`/app/ekip-bul/${parsedRoleId.data}?bildirim=basvuru-gonderildi`);
}

export async function withdrawApplicationAction(formData: FormData) {
  const applicantId = await requireAuthenticatedUserId();
  const parsedApplicationId = teamEntityIdSchema.safeParse(
    formData.get("applicationId"),
  );

  if (!parsedApplicationId.success) {
    redirect("/app/basvurularim?bildirim=islem-basarisiz");
  }

  const application = await getPrisma().projectApplication.findFirst({
    where: {
      id: parsedApplicationId.data,
      applicantId,
      status: "PENDING",
    },
    select: {
      id: true,
      roleId: true,
      role: { select: { project: { select: { slug: true } } } },
    },
  });

  if (!application) {
    redirect("/app/basvurularim?bildirim=islem-basarisiz");
  }

  const result = await getPrisma().projectApplication.updateMany({
    where: {
      id: application.id,
      applicantId,
      status: "PENDING",
    },
    data: {
      status: "WITHDRAWN",
    },
  });

  if (result.count === 0) {
    redirect("/app/basvurularim?bildirim=islem-basarisiz");
  }

  revalidateTeamPaths(application.role.project.slug, application.roleId);
  redirect("/app/basvurularim?bildirim=basvuru-geri-cekildi");
}

export async function acceptApplicationAction(formData: FormData) {
  const reviewerId = await requireAuthenticatedUserId();
  const projectSlug = String(formData.get("projectSlug") ?? "");
  const parsedApplicationId = teamEntityIdSchema.safeParse(
    formData.get("applicationId"),
  );

  if (!parsedApplicationId.success) {
    redirect(
      `/app/projeler/${projectSlug}/basvurular?bildirim=islem-basarisiz`,
    );
  }

  let roleId = "";

  try {
    roleId = await runSerializableTransaction(async (transaction) => {
      const application = await transaction.projectApplication.findUnique({
        where: { id: parsedApplicationId.data },
        select: {
          id: true,
          applicantId: true,
          status: true,
          role: {
            select: {
              id: true,
              title: true,
              isOpen: true,
              openings: true,
              filledOpenings: true,
              project: {
                select: {
                  id: true,
                  slug: true,
                  ownerId: true,
                  members: {
                    where: {
                      userId: reviewerId,
                      isActive: true,
                      memberRole: "MANAGER",
                    },
                    select: { id: true },
                    take: 1,
                  },
                },
              },
            },
          },
        },
      });

      if (!application || application.role.project.slug !== projectSlug) {
        throw new TeamDomainError("Başvuru bulunamadı.");
      }

      const canManage =
        application.role.project.ownerId === reviewerId ||
        application.role.project.members.length > 0;

      if (!canManage) {
        throw new TeamDomainError("Bu başvuruyu yönetme yetkin yok.");
      }

      if (application.status !== "PENDING") {
        throw new TeamDomainError("Bu başvuru artık beklemede değil.");
      }

      if (
        !application.role.isOpen ||
        application.role.filledOpenings >= application.role.openings
      ) {
        throw new TeamDomainError("Rol kontenjanı artık dolu.");
      }

      const activeMembership = await transaction.projectMember.findFirst({
        where: {
          projectId: application.role.project.id,
          userId: application.applicantId,
          isActive: true,
        },
        select: { id: true },
      });

      if (activeMembership) {
        throw new TeamDomainError(
          "Kullanıcı bu projenin zaten aktif takım üyesi.",
        );
      }

      await transaction.projectMember.create({
        data: {
          projectId: application.role.project.id,
          userId: application.applicantId,
          roleId: application.role.id,
          displayRole: application.role.title,
          memberRole: "MEMBER",
        },
        select: { id: true },
      });

      await transaction.projectApplication.update({
        where: { id: application.id },
        data: {
          status: "ACCEPTED",
          reviewedAt: new Date(),
          reviewedById: reviewerId,
        },
        select: { id: true },
      });

      await transaction.projectApplication.updateMany({
        where: {
          id: { not: application.id },
          applicantId: application.applicantId,
          status: "PENDING",
          role: {
            projectId: application.role.project.id,
          },
        },
        data: {
          status: "REJECTED",
          reviewedAt: new Date(),
          reviewedById: reviewerId,
        },
      });

      const nextFilledOpenings = application.role.filledOpenings + 1;
      const isCapacityFull =
        nextFilledOpenings >= application.role.openings;

      await transaction.projectRole.update({
        where: { id: application.role.id },
        data: {
          filledOpenings: nextFilledOpenings,
          ...(isCapacityFull
            ? {
                isOpen: false,
                closedAt: new Date(),
                closedByCapacity: true,
              }
            : {}),
        },
        select: { id: true },
      });

      await createNotification({
        recipientId: application.applicantId,
        actorId: reviewerId,
        type: "APPLICATION_ACCEPTED",
        title: "Başvurun kabul edildi",
        body: `${application.role.title} rolü için yaptığın başvuru kabul edildi.`,
        href: `/app/projeler/${application.role.project.slug}`,
        idempotencyKey: `application-accepted:${application.id}`,
        transaction,
      });

      return application.role.id;
    });
  } catch (error) {
    const code =
      error instanceof TeamDomainError
        ? "kabul-basarisiz"
        : "islem-basarisiz";
    redirect(`/app/projeler/${projectSlug}/basvurular?bildirim=${code}`);
  }

  revalidateTeamPaths(projectSlug, roleId);
  redirect(`/app/projeler/${projectSlug}/basvurular?bildirim=kabul-edildi`);
}

export async function rejectApplicationAction(formData: FormData) {
  const reviewerId = await requireAuthenticatedUserId();
  const projectSlug = String(formData.get("projectSlug") ?? "");
  const parsedApplicationId = teamEntityIdSchema.safeParse(
    formData.get("applicationId"),
  );
  const access = await getProjectManagementAccess(projectSlug, reviewerId);

  if (!parsedApplicationId.success || !access) {
    notFound();
  }

  const application = await getPrisma().projectApplication.findFirst({
    where: {
      id: parsedApplicationId.data,
      status: "PENDING",
      role: { projectId: access.id },
    },
    select: {
      id: true,
      roleId: true,
      applicantId: true,
      role: { select: { title: true } },
    },
  });

  if (!application) {
    redirect(
      `/app/projeler/${access.slug}/basvurular?bildirim=islem-basarisiz`,
    );
  }

  const result = await getPrisma().projectApplication.updateMany({
    where: {
      id: application.id,
      status: "PENDING",
    },
    data: {
      status: "REJECTED",
      reviewedAt: new Date(),
      reviewedById: reviewerId,
    },
  });

  if (result.count === 0) {
    redirect(
      `/app/projeler/${access.slug}/basvurular?bildirim=islem-basarisiz`,
    );
  }

  await createNotification({
    recipientId: application.applicantId,
    actorId: reviewerId,
    type: "APPLICATION_REJECTED",
    title: "Başvuru sonucu",
    body: `${access.title} projesindeki ${application.role.title} rolü için başvurun bu kez kabul edilmedi.`,
    href: "/app/basvurularim",
    idempotencyKey: `application-rejected:${application.id}`,
  });

  revalidatePath("/app", "layout");
  revalidatePath("/app/bildirimler");
  revalidateTeamPaths(access.slug, application.roleId);
  redirect(
    `/app/projeler/${access.slug}/basvurular?bildirim=reddedildi`,
  );
}

export async function removeTeamMemberAction(formData: FormData) {
  const reviewerId = await requireAuthenticatedUserId();
  const projectSlug = String(formData.get("projectSlug") ?? "");
  const parsedMemberId = teamEntityIdSchema.safeParse(
    formData.get("memberId"),
  );

  if (!parsedMemberId.success) {
    redirect(
      `/app/projeler/${projectSlug}/ekip?bildirim=islem-basarisiz`,
    );
  }

  let roleId: string | undefined;

  try {
    roleId = await runSerializableTransaction(async (transaction) => {
      const project = await transaction.project.findUnique({
        where: { slug: projectSlug },
        select: {
          id: true,
          ownerId: true,
          members: {
            where: {
              userId: reviewerId,
              isActive: true,
              memberRole: "MANAGER",
            },
            select: { id: true },
            take: 1,
          },
        },
      });

      if (
        !project ||
        (project.ownerId !== reviewerId && project.members.length === 0)
      ) {
        throw new TeamDomainError("Bu takımı yönetme yetkin yok.");
      }

      const member = await transaction.projectMember.findFirst({
        where: {
          id: parsedMemberId.data,
          projectId: project.id,
          isActive: true,
        },
        select: {
          id: true,
          userId: true,
          roleId: true,
          role: {
            select: {
              id: true,
              openings: true,
              filledOpenings: true,
              closedByCapacity: true,
            },
          },
        },
      });

      if (!member) {
        throw new TeamDomainError("Takım üyesi zaten çıkarılmış.");
      }

      if (member.userId === project.ownerId) {
        throw new TeamDomainError("Proje sahibi takımdan çıkarılamaz.");
      }

      await transaction.projectMember.update({
        where: { id: member.id },
        data: {
          isActive: false,
          leftAt: new Date(),
        },
        select: { id: true },
      });

      if (member.role && member.role.filledOpenings > 0) {
        const nextFilledOpenings = member.role.filledOpenings - 1;
        const shouldReopen =
          member.role.closedByCapacity &&
          nextFilledOpenings < member.role.openings;

        await transaction.projectRole.update({
          where: { id: member.role.id },
          data: {
            filledOpenings: nextFilledOpenings,
            ...(shouldReopen
              ? {
                  isOpen: true,
                  closedAt: null,
                  closedByCapacity: false,
                }
              : {}),
          },
          select: { id: true },
        });
      }

      return member.roleId ?? undefined;
    });
  } catch {
    redirect(
      `/app/projeler/${projectSlug}/ekip?bildirim=uye-cikarma-basarisiz`,
    );
  }

  revalidateTeamPaths(projectSlug, roleId);
  redirect(`/app/projeler/${projectSlug}/ekip?bildirim=uye-cikarildi`);
}
