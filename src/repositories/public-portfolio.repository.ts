import { unstable_cache } from "next/cache";
import { createClient } from "@supabase/supabase-js";
import { ACTIVE_CV_PATH, PORTFOLIO_BUCKET } from "@/repositories/cms.repository";
import { getSupabasePublicEnv } from "@/lib/env";
import type { CertificateRow, Database, ExperienceRow, ProjectRow } from "@/types/database";

export interface PublicPortfolioData {
  projects: ProjectRow[];
  experiences: ExperienceRow[];
  certificates: CertificateRow[];
  cvUrl: string | null;
}

function getPublicClient() {
  const { url, anonKey } = getSupabasePublicEnv();
  return createClient<Database>(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

async function fetchPublicPortfolio(): Promise<PublicPortfolioData> {
  const supabase = getPublicClient();

  const [projectsRes, experiencesRes, certificatesRes, cvAssetsRes] = await Promise.all([
    supabase.from("projects").select("*").eq("status", "published").order("sort_order", { ascending: true }).order("created_at", { ascending: false }),
    supabase.from("experiences").select("*").order("sort_order", { ascending: true }).order("created_at", { ascending: false }),
    supabase.from("certificates").select("*").order("sort_order", { ascending: true }).order("created_at", { ascending: false }),
    supabase.storage.from(PORTFOLIO_BUCKET).list("cv", { limit: 100, sortBy: { column: "updated_at", order: "desc" } }),
  ]);

  if (projectsRes.error) throw new Error(`Failed to load projects: ${projectsRes.error.message}`);
  if (experiencesRes.error) throw new Error(`Failed to load experiences: ${experiencesRes.error.message}`);
  if (certificatesRes.error) throw new Error(`Failed to load certificates: ${certificatesRes.error.message}`);

  const cvAssets = (cvAssetsRes.data ?? []).filter((e) => e.name?.includes("."));
  const activeCv = cvAssets.find((asset) => asset.name === "active-cv.pdf");
  const baseCvUrl = supabase.storage.from(PORTFOLIO_BUCKET).getPublicUrl(ACTIVE_CV_PATH).data.publicUrl;
  const cvUrl = activeCv
    ? `${supabase.storage.from(PORTFOLIO_BUCKET).getPublicUrl(`cv/${activeCv.name}`).data.publicUrl}?v=${encodeURIComponent(activeCv.updated_at ?? "active")}`
    : baseCvUrl;

  return {
    projects: projectsRes.data ?? [],
    experiences: experiencesRes.data ?? [],
    certificates: certificatesRes.data ?? [],
    cvUrl,
  };
}

export const getPublicPortfolioData = unstable_cache(
  fetchPublicPortfolio,
  ["public-portfolio"],
  { tags: ["public-portfolio", "projects", "experiences", "certificates", "cv"], revalidate: 300 },
);
