import { getAuthContext } from "@/lib/supabase/server";
import { CmsRepository } from "@/repositories/cms.repository";
import { ExperienceManager } from "@/components/admin/experience-manager";

export const dynamic = "force-dynamic";

export default async function AdminExperiencesPage() {
  const { supabase } = await getAuthContext();
  const repository = new CmsRepository(supabase);
  const experiences = await repository.listExperiences();

  return <ExperienceManager experiences={experiences} />;
}
