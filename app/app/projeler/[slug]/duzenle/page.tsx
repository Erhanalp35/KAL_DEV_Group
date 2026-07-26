import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/auth";
import ProjectEditorHeader from "@/components/projects/ProjectEditorHeader";
import ProjectForm from "@/components/projects/ProjectForm";
import { getOwnedProject } from "@/lib/projects/queries";
import { updateProjectAction } from "../../actions";

export const metadata: Metadata = {
  title: "Projeyi Düzenle",
};

export default async function EditProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/giris");
  }

  const { slug } = await params;

  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    notFound();
  }

  const project = await getOwnedProject(slug, session.user.id);

  if (!project) {
    notFound();
  }

  const updateAction = updateProjectAction.bind(null, project.id);

  return (
    <div className="mx-auto max-w-[980px]">
      <ProjectEditorHeader
        eyebrow="Proje Düzenleme"
        title={project.title}
        description="Proje bilgilerini güncelle. Kalıcı proje bağlantın değişmeden korunur."
        backHref={`/app/projeler/${project.slug}`}
      />
      <ProjectForm
        action={updateAction}
        mode="edit"
        cancelHref={`/app/projeler/${project.slug}`}
        defaults={{
          title: project.title,
          shortDescription: project.shortDescription,
          description: project.description,
          kind: project.kind,
          category: project.category,
          genres: project.genres.length ? project.genres : [project.category],
          engine: project.engine,
          platforms: project.platforms,
          status: project.status,
          visibility: project.visibility,
          teamSize: project.teamSize,
          maxTeamSize: project.maxTeamSize,
        }}
      />
    </div>
  );
}
