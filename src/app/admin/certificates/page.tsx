import { getAuthContext } from "@/lib/supabase/server";
import { CmsRepository } from "@/repositories/cms.repository";
import { CertificateManager } from "@/components/admin/certificate-manager";

export const dynamic = "force-dynamic";

export default async function AdminCertificatesPage() {
  const { supabase } = await getAuthContext();
  const repository = new CmsRepository(supabase);
  const certificates = await repository.listCertificates();

  return <CertificateManager certificates={certificates} />;
}
