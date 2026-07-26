import { Prisma } from "@/generated/prisma/client";
import { getPrisma } from "@/lib/prisma";
import type {
  ProjectStatusValue,
  ProjectVisibilityValue,
} from "./constants";

export const PROJECTS_PER_PAGE = 12;

export type ProjectListFilters = {
  search?: string;
  engine?: string;
  category?: string;
  status?: ProjectStatusValue;
  platform?: string;
};

const projectCardSelect = {
  id: true,
  title: true,
  slug: true,
  shortDescription: true,
  kind: true,
  status: true,
  visibility: true,
  engine: true,
  category: true,
  genres: true,
  platforms: true,
  teamSize: true,
  maxTeamSize: true,
  createdAt: true,
  updatedAt: true,
  ownerId: true,
  owner: {
    select: {
      username: true,
      displayName: true,
      avatarUrl: true,
    },
  },
} satisfies Prisma.ProjectSelect;

const projectDetailsSelect = {
  ...projectCardSelect,
  description: true,
  publishedAt: true,
} satisfies Prisma.ProjectSelect;

export type ProjectCardData = Prisma.ProjectGetPayload<{
  select: typeof projectCardSelect;
}>;

export type ProjectDetailsData = Prisma.ProjectGetPayload<{
  select: typeof projectDetailsSelect;
}>;

function createFilterWhere(
  filters: ProjectListFilters,
): Prisma.ProjectWhereInput {
  const search = filters.search?.trim();

  return {
    ...(search
      ? {
          OR: [
            { title: { contains: search, mode: "insensitive" as const } },
            {
              shortDescription: {
                contains: search,
                mode: "insensitive" as const,
              },
            },
            { engine: { contains: search, mode: "insensitive" as const } },
            { category: { contains: search, mode: "insensitive" as const } },
          ],
        }
      : {}),
    ...(filters.engine ? { engine: filters.engine } : {}),
    ...(filters.category ? { category: filters.category } : {}),
    ...(filters.status ? { status: filters.status } : {}),
    ...(filters.platform ? { platforms: { has: filters.platform } } : {}),
  };
}

export async function getProjectsPage({
  ownerId,
  mode,
  filters,
  page,
}: {
  ownerId: string;
  mode: "mine" | "discover";
  filters: ProjectListFilters;
  page: number;
}) {
  const prisma = getPrisma();
  const where: Prisma.ProjectWhereInput = {
    ...createFilterWhere(filters),
    ...(mode === "mine"
      ? { ownerId }
      : { visibility: "PUBLIC" satisfies ProjectVisibilityValue }),
  };
  const [projects, total] = await Promise.all([
    prisma.project.findMany({
      where,
      select: projectCardSelect,
      orderBy: { updatedAt: "desc" },
      skip: (page - 1) * PROJECTS_PER_PAGE,
      take: PROJECTS_PER_PAGE,
    }),
    prisma.project.count({ where }),
  ]);

  return {
    projects,
    total,
    totalPages: Math.max(1, Math.ceil(total / PROJECTS_PER_PAGE)),
  };
}

export async function getProjectForViewer(slug: string, viewerId: string) {
  const prisma = getPrisma();
  const project = await prisma.project.findUnique({
    where: { slug },
    select: projectDetailsSelect,
  });

  if (
    !project ||
    (project.visibility === "PRIVATE" && project.ownerId !== viewerId)
  ) {
    return null;
  }

  return project;
}

export async function getOwnedProject(slug: string, ownerId: string) {
  return getPrisma().project.findFirst({
    where: { slug, ownerId },
    select: projectDetailsSelect,
  });
}
