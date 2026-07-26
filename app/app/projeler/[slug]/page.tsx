import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/auth";
import ProjectDetails from "@/components/projects/ProjectDetails";
import ProjectNotice from "@/components/projects/ProjectNotice";
import ProjectTeamOverview from "@/components/team/ProjectTeamOverview";
import { getProjectForViewer } from "@/lib/projects/queries";
import { getProjectTeamOverview } from "@/lib/team/queries";

export const metadata: Metadata = {
  title: "Proje Detayı",
};

type ProjectDetailsPageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function getFirstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function ProjectDetailsPage({
  params,
  searchParams,
}: ProjectDetailsPageProps) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/giris");
  }

  const { slug } = await params;

  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    notFound();
  }

  const project = await getProjectForViewer(slug, session.user.id);

  if (!project) {
    notFound();
  }

  const teamOverview = await getProjectTeamOverview(project.id);

  if (!teamOverview) {
    notFound();
  }

  const resolvedSearchParams = await searchParams;

  return (
    <div>
      <ProjectNotice
        code={getFirstValue(resolvedSearchParams.bildirim)}
      />
      <ProjectDetails
        project={project}
        isOwner={project.ownerId === session.user.id}
      />
      <ProjectTeamOverview
        project={teamOverview}
        projectSlug={project.slug}
        isOwner={project.ownerId === session.user.id}
      />
    </div>
  );
}
