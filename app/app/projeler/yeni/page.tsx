import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import ProjectEditorHeader from "@/components/projects/ProjectEditorHeader";
import ProjectForm from "@/components/projects/ProjectForm";
import { createProjectAction } from "../actions";

export const metadata: Metadata = {
  title: "Yeni Proje Oluştur",
  description: "KAL DEV üzerinde yeni bir proje oluştur.",
};

export default async function NewProjectPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/giris");
  }

  return (
    <div className="mx-auto max-w-[980px]">
      <ProjectEditorHeader
        eyebrow="Yeni Proje"
        title="Fikrini projeye dönüştür."
        description="Temel bilgileri doldur, görünürlüğü belirle ve projenin geliştirme alanını oluştur."
        backHref="/app/projeler"
      />
      <ProjectForm
        action={createProjectAction}
        mode="create"
        cancelHref="/app/projeler"
        defaults={{
          title: "",
          shortDescription: "",
          description: "",
          kind: "GAME",
          category: "Aksiyon",
          genres: ["Aksiyon"],
          engine: "Henüz Belirlenmedi",
          platforms: ["Windows"],
          status: "DRAFT",
          visibility: "PRIVATE",
          teamSize: 1,
          maxTeamSize: 4,
        }}
      />
    </div>
  );
}
