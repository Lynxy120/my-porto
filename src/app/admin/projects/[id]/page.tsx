import { notFound } from "next/navigation";
import { getAuthContext } from "@/lib/supabase/server";
import { CmsRepository } from "@/repositories/cms.repository";
import { ProjectForm } from "@/components/admin/project-form";
import { projectRowToInput } from "@/lib/cms-mappers";

export const dynamic = "force-dynamic";

interface EditProjectPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditProjectPage({ params }: EditProjectPageProps) {
  const { id } = await params;
  const { supabase } = await getAuthContext();
  const repository = new CmsRepository(supabase);
  const project = await repository.getProjectById(id);

  if (!project) {
    notFound();
  }

  return (
    <ProjectForm
      mode="edit"
      projectId={project.id}
      initialValue={projectRowToInput(project)}
    />
  );
}
