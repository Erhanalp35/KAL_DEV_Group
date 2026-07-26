import { Prisma } from "@/generated/prisma/client";
import { getPrisma } from "@/lib/prisma";
import {
  getRoleTypesMatchingSearch,
  type ApplicationStatusValue,
  type CommitmentTypeValue,
  type ExperienceLevelValue,
  type ProjectRoleTypeValue,
  type WorkTypeValue,
} from "./constants";
import { getProjectManagementAccess } from "./permissions";

export const TEAM_ROLES_PER_PAGE = 12;
export const APPLICATIONS_PER_PAGE = 12;

export type TeamRoleListFilters = {
  search?: string;
  roleType?: ProjectRoleTypeValue;
  experienceLevel?: ExperienceLevelValue;
  workType?: WorkTypeValue;
  commitment?: CommitmentTypeValue;
  engine?: string;
  category?: string;
};

function createRoleCardSelect(viewerId: string) {
  return {
    id: true,
    title: true,
    roleType: true,
    description: true,
    experienceLevel: true,
    workType: true,
    commitment: true,
    openings: true,
    filledOpenings: true,
    isOpen: true,
    createdAt: true,
    project: {
      select: {
        id: true,
        title: true,
        slug: true,
        engine: true,
        category: true,
        ownerId: true,
        owner: {
          select: {
            username: true,
            displayName: true,
            avatarUrl: true,
          },
        },
        members: {
          where: { userId: viewerId, isActive: true },
          select: { id: true },
          take: 1,
        },
      },
    },
    applications: {
      where: { applicantId: viewerId },
      orderBy: { createdAt: "desc" as const },
      take: 1,
      select: {
        id: true,
        status: true,
      },
    },
  } satisfies Prisma.ProjectRoleSelect;
}

function createRoleDetailsSelect(viewerId: string) {
  return {
    id: true,
    projectId: true,
    title: true,
    roleType: true,
    description: true,
    requirements: true,
    responsibilities: true,
    experienceLevel: true,
    workType: true,
    commitment: true,
    openings: true,
    filledOpenings: true,
    isOpen: true,
    closedAt: true,
    createdAt: true,
    updatedAt: true,
    project: {
      select: {
        id: true,
        title: true,
        slug: true,
        shortDescription: true,
        description: true,
        engine: true,
        category: true,
        visibility: true,
        ownerId: true,
        owner: {
          select: {
            username: true,
            displayName: true,
            avatarUrl: true,
            kalCode: true,
          },
        },
        members: {
          where: { userId: viewerId, isActive: true },
          select: { id: true, displayRole: true },
          take: 1,
        },
      },
    },
    applications: {
      where: { applicantId: viewerId },
      orderBy: { createdAt: "desc" as const },
      take: 1,
      select: {
        id: true,
        status: true,
        createdAt: true,
        updatedAt: true,
      },
    },
  } satisfies Prisma.ProjectRoleSelect;
}

export type TeamRoleCardData = Prisma.ProjectRoleGetPayload<{
  select: ReturnType<typeof createRoleCardSelect>;
}>;

export type TeamRoleDetailsData = Prisma.ProjectRoleGetPayload<{
  select: ReturnType<typeof createRoleDetailsSelect>;
}>;

function createTeamRoleWhere(
  filters: TeamRoleListFilters,
): Prisma.ProjectRoleWhereInput {
  const search = filters.search?.trim();
  const matchingRoleTypes = search ? getRoleTypesMatchingSearch(search) : [];

  return {
    isOpen: true,
    openings: { gt: 0 },
    project: {
      visibility: "PUBLIC",
      ...(filters.engine ? { engine: filters.engine } : {}),
      ...(filters.category ? { category: filters.category } : {}),
    },
    ...(filters.roleType ? { roleType: filters.roleType } : {}),
    ...(filters.experienceLevel
      ? { experienceLevel: filters.experienceLevel }
      : {}),
    ...(filters.workType ? { workType: filters.workType } : {}),
    ...(filters.commitment ? { commitment: filters.commitment } : {}),
    ...(search
      ? {
          OR: [
            { title: { contains: search, mode: "insensitive" } },
            { description: { contains: search, mode: "insensitive" } },
            {
              project: {
                title: { contains: search, mode: "insensitive" },
              },
            },
            ...(matchingRoleTypes.length > 0
              ? [{ roleType: { in: matchingRoleTypes } }]
              : []),
          ],
        }
      : {}),
  };
}

export async function getTeamRolesPage({
  viewerId,
  filters,
  page,
}: {
  viewerId: string;
  filters: TeamRoleListFilters;
  page: number;
}) {
  const prisma = getPrisma();
  const where = createTeamRoleWhere(filters);
  const select = createRoleCardSelect(viewerId);
  const [roles, total] = await Promise.all([
    prisma.projectRole.findMany({
      where,
      select,
      orderBy: [{ createdAt: "desc" }, { id: "asc" }],
      skip: (page - 1) * TEAM_ROLES_PER_PAGE,
      take: TEAM_ROLES_PER_PAGE,
    }),
    prisma.projectRole.count({ where }),
  ]);

  return {
    roles,
    total,
    totalPages: Math.max(1, Math.ceil(total / TEAM_ROLES_PER_PAGE)),
  };
}

export async function getTeamRoleForViewer(
  roleId: string,
  viewerId: string,
) {
  const role = await getPrisma().projectRole.findUnique({
    where: { id: roleId },
    select: createRoleDetailsSelect(viewerId),
  });

  if (!role) {
    return null;
  }

  const canView =
    role.project.visibility === "PUBLIC" ||
    role.project.ownerId === viewerId ||
    role.project.members.length > 0;

  return canView ? role : null;
}

const teamManagementSelect = {
  id: true,
  title: true,
  slug: true,
  ownerId: true,
  teamSize: true,
  maxTeamSize: true,
  owner: {
    select: {
      id: true,
      username: true,
      displayName: true,
      avatarUrl: true,
      kalCode: true,
    },
  },
  members: {
    where: { isActive: true },
    orderBy: { joinedAt: "asc" as const },
    select: {
      id: true,
      displayRole: true,
      memberRole: true,
      joinedAt: true,
      isActive: true,
      user: {
        select: {
          id: true,
          username: true,
          displayName: true,
          avatarUrl: true,
          kalCode: true,
        },
      },
      role: {
        select: {
          id: true,
          title: true,
        },
      },
    },
  },
  roles: {
    orderBy: [{ isOpen: "desc" as const }, { createdAt: "desc" as const }],
    select: {
      id: true,
      title: true,
      roleType: true,
      experienceLevel: true,
      workType: true,
      commitment: true,
      openings: true,
      filledOpenings: true,
      isOpen: true,
      closedAt: true,
      createdAt: true,
      _count: {
        select: {
          applications: {
            where: { status: "PENDING" as const },
          },
        },
      },
    },
  },
} satisfies Prisma.ProjectSelect;

export type ProjectTeamManagementData = Prisma.ProjectGetPayload<{
  select: typeof teamManagementSelect;
}>;

export async function getProjectTeamManagement(
  slug: string,
  viewerId: string,
) {
  const access = await getProjectManagementAccess(slug, viewerId);

  if (!access) {
    return null;
  }

  return getPrisma().project.findUnique({
    where: { id: access.id },
    select: teamManagementSelect,
  });
}

const applicantCardSelect = {
  id: true,
  message: true,
  experienceSummary: true,
  portfolioUrl: true,
  status: true,
  createdAt: true,
  updatedAt: true,
  reviewedAt: true,
  applicant: {
    select: {
      id: true,
      username: true,
      displayName: true,
      avatarUrl: true,
      kalCode: true,
    },
  },
  role: {
    select: {
      id: true,
      title: true,
      roleType: true,
      isOpen: true,
    },
  },
} satisfies Prisma.ProjectApplicationSelect;

export type ApplicantCardData = Prisma.ProjectApplicationGetPayload<{
  select: typeof applicantCardSelect;
}>;

export async function getProjectApplicationsPage({
  slug,
  viewerId,
  status,
  roleId,
  page,
}: {
  slug: string;
  viewerId: string;
  status?: ApplicationStatusValue;
  roleId?: string;
  page: number;
}) {
  const access = await getProjectManagementAccess(slug, viewerId);

  if (!access) {
    return null;
  }

  const prisma = getPrisma();
  const where: Prisma.ProjectApplicationWhereInput = {
    role: {
      projectId: access.id,
    },
    ...(status ? { status } : {}),
    ...(roleId ? { roleId } : {}),
  };
  const [applications, total, roles] = await Promise.all([
    prisma.projectApplication.findMany({
      where,
      select: applicantCardSelect,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * APPLICATIONS_PER_PAGE,
      take: APPLICATIONS_PER_PAGE,
    }),
    prisma.projectApplication.count({ where }),
    prisma.projectRole.findMany({
      where: { projectId: access.id },
      select: { id: true, title: true },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return {
    project: access,
    applications,
    roles,
    total,
    totalPages: Math.max(1, Math.ceil(total / APPLICATIONS_PER_PAGE)),
  };
}

const myApplicationCardSelect = {
  id: true,
  status: true,
  createdAt: true,
  updatedAt: true,
  reviewedAt: true,
  role: {
    select: {
      id: true,
      title: true,
      roleType: true,
      isOpen: true,
      project: {
        select: {
          title: true,
          slug: true,
          engine: true,
          category: true,
        },
      },
    },
  },
} satisfies Prisma.ProjectApplicationSelect;

export type MyApplicationCardData = Prisma.ProjectApplicationGetPayload<{
  select: typeof myApplicationCardSelect;
}>;

export async function getMyApplicationsPage({
  applicantId,
  status,
  page,
}: {
  applicantId: string;
  status?: ApplicationStatusValue;
  page: number;
}) {
  const prisma = getPrisma();
  const where: Prisma.ProjectApplicationWhereInput = {
    applicantId,
    ...(status ? { status } : {}),
  };
  const [applications, total] = await Promise.all([
    prisma.projectApplication.findMany({
      where,
      select: myApplicationCardSelect,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * APPLICATIONS_PER_PAGE,
      take: APPLICATIONS_PER_PAGE,
    }),
    prisma.projectApplication.count({ where }),
  ]);

  return {
    applications,
    total,
    totalPages: Math.max(1, Math.ceil(total / APPLICATIONS_PER_PAGE)),
  };
}

const projectTeamOverviewSelect = {
  owner: {
    select: {
      id: true,
      username: true,
      displayName: true,
      avatarUrl: true,
      kalCode: true,
    },
  },
  members: {
    where: { isActive: true },
    orderBy: { joinedAt: "asc" as const },
    select: {
      id: true,
      displayRole: true,
      memberRole: true,
      joinedAt: true,
      user: {
        select: {
          id: true,
          username: true,
          displayName: true,
          avatarUrl: true,
          kalCode: true,
        },
      },
    },
  },
  roles: {
    where: { isOpen: true, openings: { gt: 0 } },
    orderBy: { createdAt: "desc" as const },
    select: {
      id: true,
      title: true,
      roleType: true,
      experienceLevel: true,
      openings: true,
      filledOpenings: true,
    },
  },
} satisfies Prisma.ProjectSelect;

export type ProjectTeamOverviewData = Prisma.ProjectGetPayload<{
  select: typeof projectTeamOverviewSelect;
}>;

export async function getProjectTeamOverview(projectId: string) {
  return getPrisma().project.findUnique({
    where: { id: projectId },
    select: projectTeamOverviewSelect,
  });
}

