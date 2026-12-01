import type { SupabaseClient } from "@supabase/supabase-js";
import type {
  CertificateInsert,
  CertificateRow,
  CertificateUpdate,
  Database,
  ExperienceInsert,
  ExperienceRow,
  ExperienceUpdate,
  ProjectCategory,
  ProjectInsert,
  ProjectRow,
  ProjectStatus,
  ProjectUpdate,
} from "@/types/database";

export const PORTFOLIO_BUCKET = "portfolio-assets";
export const ACTIVE_CV_PATH = "cv/active-cv.pdf";

export interface ProjectListFilters {
  status?: ProjectStatus;
  category?: ProjectCategory;
  search?: string;
}

export interface RestoreInput {
  projects: ProjectInsert[];
  experiences: ExperienceInsert[];
  certificates: CertificateInsert[];
}

export interface RestoreResult {
  projects: number;
  experiences: number;
  certificates: number;
}

export interface StorageAsset {
  name: string;
  path: string;
  url: string;
  updatedAt: string | null;
}

export interface ICmsRepository {
  listProjects(filters?: ProjectListFilters): Promise<ProjectRow[]>;
  getProjectById(id: string): Promise<ProjectRow | null>;
  createProject(input: ProjectInsert): Promise<ProjectRow>;
  updateProject(id: string, input: ProjectUpdate): Promise<ProjectRow>;
  deleteProject(id: string): Promise<void>;

  listExperiences(): Promise<ExperienceRow[]>;
  getExperienceById(id: string): Promise<ExperienceRow | null>;
  createExperience(input: ExperienceInsert): Promise<ExperienceRow>;
  updateExperience(id: string, input: ExperienceUpdate): Promise<ExperienceRow>;
  deleteExperience(id: string): Promise<void>;

  listCertificates(): Promise<CertificateRow[]>;
  getCertificateById(id: string): Promise<CertificateRow | null>;
  createCertificate(input: CertificateInsert): Promise<CertificateRow>;
  updateCertificate(
    id: string,
    input: CertificateUpdate,
  ): Promise<CertificateRow>;
  deleteCertificate(id: string): Promise<void>;

  exportAll(): Promise<{
    projects: ProjectRow[];
    experiences: ExperienceRow[];
    certificates: CertificateRow[];
  }>;
  restoreAll(input: RestoreInput): Promise<RestoreResult>;

  uploadAsset(path: string, file: File, contentType: string): Promise<string>;
  deleteAsset(path: string): Promise<void>;
  getAssetUrl(path: string): string;
  listAssets(prefix: string): Promise<StorageAsset[]>;
}

function fail(context: string, message: string): never {
  throw new Error(`${context}: ${message}`);
}

export class CmsRepository implements ICmsRepository {
  constructor(private readonly client: SupabaseClient<Database>) {}

  async listProjects(filters: ProjectListFilters = {}): Promise<ProjectRow[]> {
    let query = this.client
      .from("projects")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (filters.status) {
      query = query.eq("status", filters.status);
    }

    if (filters.category) {
      query = query.eq("category", filters.category);
    }

    if (filters.search) {
      const term = filters.search.replace(/[,%]/g, " ").trim();

      if (term.length > 0) {
        query = query.or(
          [
            `slug.ilike.%${term}%`,
            `title->>id.ilike.%${term}%`,
            `title->>en.ilike.%${term}%`,
          ].join(","),
        );
      }
    }

    const { data, error } = await query;

    if (error) {
      fail("Failed to load projects", error.message);
    }

    return data ?? [];
  }

  async getProjectById(id: string): Promise<ProjectRow | null> {
    const { data, error } = await this.client
      .from("projects")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (error) {
      fail("Failed to load project", error.message);
    }

    return data;
  }

  async createProject(input: ProjectInsert): Promise<ProjectRow> {
    const { data, error } = await this.client
      .from("projects")
      .insert(input)
      .select()
      .single();

    if (error || !data) {
      fail("Failed to create project", error?.message ?? "No row returned.");
    }

    return data;
  }

  async updateProject(
    id: string,
    input: ProjectUpdate,
  ): Promise<ProjectRow> {
    const { data, error } = await this.client
      .from("projects")
      .update({ ...input, updated_at: new Date().toISOString() })
      .eq("id", id)
      .select()
      .single();

    if (error || !data) {
      fail("Failed to update project", error?.message ?? "No row returned.");
    }

    return data;
  }

  async deleteProject(id: string): Promise<void> {
    const { error } = await this.client.from("projects").delete().eq("id", id);

    if (error) {
      fail("Failed to delete project", error.message);
    }
  }

  async listExperiences(): Promise<ExperienceRow[]> {
    const { data, error } = await this.client
      .from("experiences")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (error) {
      fail("Failed to load experiences", error.message);
    }

    return data ?? [];
  }

  async getExperienceById(id: string): Promise<ExperienceRow | null> {
    const { data, error } = await this.client
      .from("experiences")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (error) {
      fail("Failed to load experience", error.message);
    }

    return data;
  }

  async createExperience(input: ExperienceInsert): Promise<ExperienceRow> {
    const { data, error } = await this.client
      .from("experiences")
      .insert(input)
      .select()
      .single();

    if (error || !data) {
      fail("Failed to create experience", error?.message ?? "No row returned.");
    }

    return data;
  }

  async updateExperience(
    id: string,
    input: ExperienceUpdate,
  ): Promise<ExperienceRow> {
    const { data, error } = await this.client
      .from("experiences")
      .update(input)
      .eq("id", id)
      .select()
      .single();

    if (error || !data) {
      fail("Failed to update experience", error?.message ?? "No row returned.");
    }

    return data;
  }

  async deleteExperience(id: string): Promise<void> {
    const { error } = await this.client
      .from("experiences")
      .delete()
      .eq("id", id);

    if (error) {
      fail("Failed to delete experience", error.message);
    }
  }

  async listCertificates(): Promise<CertificateRow[]> {
    const { data, error } = await this.client
      .from("certificates")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (error) {
      fail("Failed to load certificates", error.message);
    }

    return data ?? [];
  }

  async getCertificateById(id: string): Promise<CertificateRow | null> {
    const { data, error } = await this.client
      .from("certificates")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (error) {
      fail("Failed to load certificate", error.message);
    }

    return data;
  }

  async createCertificate(
    input: CertificateInsert,
  ): Promise<CertificateRow> {
    const { data, error } = await this.client
      .from("certificates")
      .insert(input)
      .select()
      .single();

    if (error || !data) {
      fail("Failed to create certificate", error?.message ?? "No row returned.");
    }

    return data;
  }

  async updateCertificate(
    id: string,
    input: CertificateUpdate,
  ): Promise<CertificateRow> {
    const { data, error } = await this.client
      .from("certificates")
      .update(input)
      .eq("id", id)
      .select()
      .single();

    if (error || !data) {
      fail("Failed to update certificate", error?.message ?? "No row returned.");
    }

    return data;
  }

  async deleteCertificate(id: string): Promise<void> {
    const { error } = await this.client
      .from("certificates")
      .delete()
      .eq("id", id);

    if (error) {
      fail("Failed to delete certificate", error.message);
    }
  }

  async exportAll(): Promise<{
    projects: ProjectRow[];
    experiences: ExperienceRow[];
    certificates: CertificateRow[];
  }> {
    const [projects, experiences, certificates] = await Promise.all([
      this.listProjects(),
      this.listExperiences(),
      this.listCertificates(),
    ]);

    return { projects, experiences, certificates };
  }

  async restoreAll(input: RestoreInput): Promise<RestoreResult> {
    await this.clearTable("projects");
    await this.clearTable("experiences");
    await this.clearTable("certificates");

    if (input.projects.length > 0) {
      const { error } = await this.client.from("projects").insert(input.projects);

      if (error) {
        fail("Failed to restore projects", error.message);
      }
    }

    if (input.experiences.length > 0) {
      const { error } = await this.client
        .from("experiences")
        .insert(input.experiences);

      if (error) {
        fail("Failed to restore experiences", error.message);
      }
    }

    if (input.certificates.length > 0) {
      const { error } = await this.client
        .from("certificates")
        .insert(input.certificates);

      if (error) {
        fail("Failed to restore certificates", error.message);
      }
    }

    return {
      projects: input.projects.length,
      experiences: input.experiences.length,
      certificates: input.certificates.length,
    };
  }

  private async clearTable(
    table: "projects" | "experiences" | "certificates",
  ): Promise<void> {
    const { error } = await this.client
      .from(table)
      .delete()
      .not("id", "is", null);

    if (error) {
      fail(`Failed to clear ${table}`, error.message);
    }
  }

  async uploadAsset(
    path: string,
    file: File,
    contentType: string,
  ): Promise<string> {
    const { error } = await this.client.storage
      .from(PORTFOLIO_BUCKET)
      .upload(path, file, {
        contentType,
        upsert: true,
        cacheControl: "3600",
      });

    if (error) {
      fail("Failed to upload asset", error.message);
    }

    return this.getAssetUrl(path);
  }

  async deleteAsset(path: string): Promise<void> {
    const { error } = await this.client.storage
      .from(PORTFOLIO_BUCKET)
      .remove([path]);

    if (error) {
      fail("Failed to delete asset", error.message);
    }
  }

  getAssetUrl(path: string): string {
    const { data } = this.client.storage
      .from(PORTFOLIO_BUCKET)
      .getPublicUrl(path);

    return data.publicUrl;
  }

  async listAssets(prefix: string): Promise<StorageAsset[]> {
    const { data, error } = await this.client.storage
      .from(PORTFOLIO_BUCKET)
      .list(prefix, {
        limit: 100,
        sortBy: { column: "updated_at", order: "desc" },
      });

    if (error) {
      fail("Failed to list assets", error.message);
    }

    return (data ?? [])
      .filter((entry) => entry.name && entry.name.includes("."))
      .map((entry) => {
        const path = prefix.length > 0 ? `${prefix}/${entry.name}` : entry.name;

        return {
          name: entry.name,
          path,
          url: this.getAssetUrl(path),
          updatedAt: entry.updated_at ?? null,
        };
      });
  }
}
