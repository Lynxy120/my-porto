"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath, revalidateTag } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { AuditRepository } from "@/repositories/audit.repository";
import {
  ACTIVE_CV_PATH,
  CmsRepository,
  type RestoreResult,
} from "@/repositories/cms.repository";
import { GeminiTranslationService } from "@/services/translation.service";
import { GitHubMetadataService } from "@/services/github.service";
import { aiTranslationRateLimiter } from "@/services/rate-limit.service";
import { errorResponse, successResponse } from "@/types/common";
import type { ActionResponse } from "@/types/common";
import type {
  AuditAction,
  AuditEntity,
  AuditSeverity,
  CertificateInsert,
  ExperienceInsert,
  Json,
  ProjectInsert,
  ProjectStatus,
} from "@/types/database";
import {
  backupPayloadSchema,
  certificateInputSchema,
  experienceInputSchema,
  experienceTranslationSourceSchema,
  idSchema,
  projectInputSchema,
  projectStatusSchema,
  projectTranslationSourceSchema,
} from "@/validators/cms.validator";
import type {
  BackupCertificate,
  BackupExperience,
  BackupPayload,
  BackupProject,
  CertificateInput,
  ExperienceInput,
  ProjectInput,
} from "@/validators/cms.validator";
import type {
  ExperienceTranslationFields,
  ProjectTranslationFields,
} from "@/services/interfaces/translation.service";
import type { GitHubRepoMetadata } from "@/services/interfaces/github.service";

const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
const MAX_CV_BYTES = 5 * 1024 * 1024;
const IMAGE_MIME = "image/webp";
const PDF_MIME = "application/pdf";
const ALLOWED_ASSET_FOLDERS = new Set([
  "projects",
  "experiences",
  "certificates",
]);

type AdminClient = Awaited<ReturnType<typeof createClient>>;

interface AdminContext {
  supabase: AdminClient;
  userId: string;
}

interface AuditEntry {
  action: AuditAction;
  entity: AuditEntity;
  details?: Json;
  severity?: AuditSeverity;
}

function toErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message;
  }

  return fallback;
}

async function getAdminContext(): Promise<AdminContext | null> {
  const supabase = await createClient();
  const [
    {
      data: { user },
    },
    { data: assurance },
  ] = await Promise.all([
    supabase.auth.getUser(),
    supabase.auth.mfa.getAuthenticatorAssuranceLevel(),
  ]);

  if (!user) {
    return null;
  }

  if (assurance?.currentLevel !== "aal2") {
    return null;
  }

  return { supabase, userId: user.id };
}

async function recordAudit(
  supabase: AdminClient,
  entry: AuditEntry,
): Promise<void> {
  const repository = new AuditRepository(supabase);

  await repository.record({
    action: entry.action,
    entity: entry.entity,
    details: entry.details ?? {},
    severity: entry.severity ?? "INFO",
  });
}

function toJson(value: unknown): Json {
  return value as Json;
}

function toProjectInsert(input: ProjectInput): ProjectInsert {
  return {
    title: toJson(input.title),
    slug: input.slug,
    category: input.category,
    summary: toJson(input.summary),
    metrics_strip: toJson(input.metrics_strip),
    problem_data: toJson(input.problem_data),
    pipeline_logic: toJson(input.pipeline_logic),
    impact_result: toJson(input.impact_result),
    tech_stack: input.tech_stack,
    github_url: input.github_url,
    demo_url: input.demo_url,
    thumbnail_url: input.thumbnail_url,
    gallery_urls: input.gallery_urls,
    is_featured: input.is_featured,
    status: input.status,
    sort_order: input.sort_order,
  };
}

function toExperienceInsert(input: ExperienceInput): ExperienceInsert {
  return {
    role_title: toJson(input.role_title),
    organization: input.organization,
    type: input.type,
    period: input.period,
    highlights: toJson(input.highlights),
    tags: input.tags,
    image_url: input.image_url,
    sort_order: input.sort_order,
  };
}

function toCertificateInsert(input: CertificateInput): CertificateInsert {
  return {
    title: toJson(input.title),
    issuer: input.issuer,
    issue_date: input.issue_date,
    credential_url: input.credential_url,
    image_url: input.image_url,
    sort_order: input.sort_order,
  };
}

function backupProjectToInsert(row: BackupProject): ProjectInsert {
  return {
    id: row.id,
    title: toJson(row.title),
    slug: row.slug,
    category: row.category,
    summary: toJson(row.summary),
    metrics_strip: toJson(row.metrics_strip),
    problem_data: toJson(row.problem_data),
    pipeline_logic: toJson(row.pipeline_logic),
    impact_result: toJson(row.impact_result),
    tech_stack: row.tech_stack,
    github_url: row.github_url,
    demo_url: row.demo_url,
    thumbnail_url: row.thumbnail_url,
    gallery_urls: row.gallery_urls,
    is_featured: row.is_featured,
    status: row.status,
    sort_order: row.sort_order,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

function backupExperienceToInsert(row: BackupExperience): ExperienceInsert {
  return {
    id: row.id,
    role_title: toJson(row.role_title),
    organization: row.organization,
    type: row.type,
    period: row.period,
    highlights: toJson(row.highlights),
    tags: row.tags,
    image_url: row.image_url,
    sort_order: row.sort_order,
    created_at: row.created_at,
  };
}

function backupCertificateToInsert(
  row: BackupCertificate,
): CertificateInsert {
  return {
    id: row.id,
    title: toJson(row.title),
    issuer: row.issuer,
    issue_date: row.issue_date,
    credential_url: row.credential_url,
    image_url: row.image_url,
    sort_order: row.sort_order,
    created_at: row.created_at,
  };
}

function revalidateProjectPaths(slug?: string): void {
  revalidatePath("/");
  revalidatePath("/projects");
  revalidatePath("/admin/projects");
  if (slug) revalidatePath(`/projects/${slug}`);
  revalidateTag("public-portfolio");
  revalidateTag("projects");
}

function revalidateExperiencePaths(): void {
  revalidatePath("/");
  revalidatePath("/admin/experiences");
  revalidateTag("public-portfolio");
  revalidateTag("experiences");
}

function revalidateCertificatePaths(): void {
  revalidatePath("/");
  revalidatePath("/admin/certificates");
  revalidateTag("public-portfolio");
  revalidateTag("certificates");
}

export async function createProjectAction(
  input: unknown,
): Promise<ActionResponse<{ id: string }>> {
  const context = await getAdminContext();

  if (!context) {
    return errorResponse(
      "Your admin session is not authorized. Sign in again with two-factor authentication.",
    );
  }

  const parsed = projectInputSchema.safeParse(input);

  if (!parsed.success) {
    return errorResponse(parsed.error.issues[0]?.message ?? "Invalid project data.");
  }

  try {
    const repository = new CmsRepository(context.supabase);
    const row = await repository.createProject(toProjectInsert(parsed.data));

    await Promise.all([
      recordAudit(context.supabase, {
        action: "PROJECT_CREATED",
        entity: "PROJECT",
        details: { project_id: row.id, slug: row.slug, status: row.status },
      }),
      Promise.resolve(revalidateProjectPaths(row.slug)),
    ]);

    return successResponse({ id: row.id });
  } catch (error) {
    return errorResponse(toErrorMessage(error, "Unable to create the project."));
  }
}

export async function updateProjectAction(
  id: string,
  input: unknown,
): Promise<ActionResponse<{ id: string }>> {
  const context = await getAdminContext();

  if (!context) {
    return errorResponse(
      "Your admin session is not authorized. Sign in again with two-factor authentication.",
    );
  }

  const parsedId = idSchema.safeParse(id);
  const parsed = projectInputSchema.safeParse(input);

  if (!parsedId.success) {
    return errorResponse("A valid project id is required.");
  }

  if (!parsed.success) {
    return errorResponse(parsed.error.issues[0]?.message ?? "Invalid project data.");
  }

  try {
    const repository = new CmsRepository(context.supabase);
    const insert = toProjectInsert(parsed.data);
    const row = await repository.updateProject(parsedId.data, insert);

    await Promise.all([
      recordAudit(context.supabase, {
        action: "PROJECT_UPDATED",
        entity: "PROJECT",
        details: {
          project_id: row.id,
          slug: row.slug,
          status: row.status,
          is_featured: row.is_featured,
        },
      }),
      Promise.resolve(revalidateProjectPaths(row.slug)),
    ]);

    return successResponse({ id: row.id });
  } catch (error) {
    return errorResponse(toErrorMessage(error, "Unable to update the project."));
  }
}

export async function deleteProjectAction(
  id: string,
): Promise<ActionResponse<null>> {
  const context = await getAdminContext();

  if (!context) {
    return errorResponse(
      "Your admin session is not authorized. Sign in again with two-factor authentication.",
    );
  }

  const parsedId = idSchema.safeParse(id);

  if (!parsedId.success) {
    return errorResponse("A valid project id is required.");
  }

  try {
    const repository = new CmsRepository(context.supabase);
    const existing = await repository.getProjectById(parsedId.data);
    await repository.deleteProject(parsedId.data);

    await Promise.all([
      recordAudit(context.supabase, {
        action: "PROJECT_DELETED",
        entity: "PROJECT",
        severity: "WARNING",
        details: {
          project_id: parsedId.data,
          slug: existing?.slug ?? null,
        },
      }),
      Promise.resolve(revalidateProjectPaths(existing?.slug)),
    ]);

    return successResponse(null);
  } catch (error) {
    return errorResponse(toErrorMessage(error, "Unable to delete the project."));
  }
}

export async function setProjectStatusAction(
  id: string,
  status: ProjectStatus,
): Promise<ActionResponse<null>> {
  const context = await getAdminContext();

  if (!context) {
    return errorResponse(
      "Your admin session is not authorized. Sign in again with two-factor authentication.",
    );
  }

  const parsedId = idSchema.safeParse(id);
  const parsedStatus = projectStatusSchema.safeParse(status);

  if (!parsedId.success || !parsedStatus.success) {
    return errorResponse("Provide a valid project id and status.");
  }

  try {
    const repository = new CmsRepository(context.supabase);
    const row = await repository.updateProject(parsedId.data, {
      status: parsedStatus.data,
    });

    await Promise.all([
      recordAudit(context.supabase, {
        action: "PROJECT_UPDATED",
        entity: "PROJECT",
        details: {
          project_id: row.id,
          slug: row.slug,
          status: row.status,
          field: "status",
        },
      }),
      Promise.resolve(revalidateProjectPaths(row.slug)),
    ]);

    return successResponse(null);
  } catch (error) {
    return errorResponse(
      toErrorMessage(error, "Unable to change the project status."),
    );
  }
}

export async function setProjectFeaturedAction(
  id: string,
  isFeatured: boolean,
): Promise<ActionResponse<null>> {
  const context = await getAdminContext();

  if (!context) {
    return errorResponse(
      "Your admin session is not authorized. Sign in again with two-factor authentication.",
    );
  }

  const parsedId = idSchema.safeParse(id);

  if (!parsedId.success) {
    return errorResponse("A valid project id is required.");
  }

  try {
    const repository = new CmsRepository(context.supabase);
    const row = await repository.updateProject(parsedId.data, {
      is_featured: Boolean(isFeatured),
    });

    await Promise.all([
      recordAudit(context.supabase, {
        action: "PROJECT_UPDATED",
        entity: "PROJECT",
        details: {
          project_id: row.id,
          slug: row.slug,
          is_featured: row.is_featured,
          field: "is_featured",
        },
      }),
      Promise.resolve(revalidateProjectPaths(row.slug)),
    ]);

    return successResponse(null);
  } catch (error) {
    return errorResponse(
      toErrorMessage(error, "Unable to change the featured flag."),
    );
  }
}

export async function createExperienceAction(
  input: unknown,
): Promise<ActionResponse<{ id: string }>> {
  const context = await getAdminContext();

  if (!context) {
    return errorResponse(
      "Your admin session is not authorized. Sign in again with two-factor authentication.",
    );
  }

  const parsed = experienceInputSchema.safeParse(input);

  if (!parsed.success) {
    return errorResponse(
      parsed.error.issues[0]?.message ?? "Invalid experience data.",
    );
  }

  try {
    const repository = new CmsRepository(context.supabase);
    const row = await repository.createExperience(
      toExperienceInsert(parsed.data),
    );

    await Promise.all([
      recordAudit(context.supabase, {
        action: "EXPERIENCE_CREATED",
        entity: "EXPERIENCE",
        details: {
          experience_id: row.id,
          organization: row.organization,
          type: row.type,
        },
      }),
      Promise.resolve(revalidateExperiencePaths()),
    ]);

    return successResponse({ id: row.id });
  } catch (error) {
    return errorResponse(
      toErrorMessage(error, "Unable to create the experience."),
    );
  }
}

export async function updateExperienceAction(
  id: string,
  input: unknown,
): Promise<ActionResponse<{ id: string }>> {
  const context = await getAdminContext();

  if (!context) {
    return errorResponse(
      "Your admin session is not authorized. Sign in again with two-factor authentication.",
    );
  }

  const parsedId = idSchema.safeParse(id);
  const parsed = experienceInputSchema.safeParse(input);

  if (!parsedId.success) {
    return errorResponse("A valid experience id is required.");
  }

  if (!parsed.success) {
    return errorResponse(
      parsed.error.issues[0]?.message ?? "Invalid experience data.",
    );
  }

  try {
    const repository = new CmsRepository(context.supabase);
    const row = await repository.updateExperience(
      parsedId.data,
      toExperienceInsert(parsed.data),
    );

    await Promise.all([
      recordAudit(context.supabase, {
        action: "EXPERIENCE_UPDATED",
        entity: "EXPERIENCE",
        details: {
          experience_id: row.id,
          organization: row.organization,
          type: row.type,
        },
      }),
      Promise.resolve(revalidateExperiencePaths()),
    ]);

    return successResponse({ id: row.id });
  } catch (error) {
    return errorResponse(
      toErrorMessage(error, "Unable to update the experience."),
    );
  }
}

export async function deleteExperienceAction(
  id: string,
): Promise<ActionResponse<null>> {
  const context = await getAdminContext();

  if (!context) {
    return errorResponse(
      "Your admin session is not authorized. Sign in again with two-factor authentication.",
    );
  }

  const parsedId = idSchema.safeParse(id);

  if (!parsedId.success) {
    return errorResponse("A valid experience id is required.");
  }

  try {
    const repository = new CmsRepository(context.supabase);
    const existing = await repository.getExperienceById(parsedId.data);
    await repository.deleteExperience(parsedId.data);

    await Promise.all([
      recordAudit(context.supabase, {
        action: "EXPERIENCE_DELETED",
        entity: "EXPERIENCE",
        severity: "WARNING",
        details: {
          experience_id: parsedId.data,
          organization: existing?.organization ?? null,
        },
      }),
      Promise.resolve(revalidateExperiencePaths()),
    ]);

    return successResponse(null);
  } catch (error) {
    return errorResponse(
      toErrorMessage(error, "Unable to delete the experience."),
    );
  }
}

export async function createCertificateAction(
  input: unknown,
): Promise<ActionResponse<{ id: string }>> {
  const context = await getAdminContext();

  if (!context) {
    return errorResponse(
      "Your admin session is not authorized. Sign in again with two-factor authentication.",
    );
  }

  const parsed = certificateInputSchema.safeParse(input);

  if (!parsed.success) {
    return errorResponse(
      parsed.error.issues[0]?.message ?? "Invalid certificate data.",
    );
  }

  try {
    const repository = new CmsRepository(context.supabase);
    const row = await repository.createCertificate(
      toCertificateInsert(parsed.data),
    );

    await Promise.all([
      recordAudit(context.supabase, {
        action: "CERTIFICATE_CREATED",
        entity: "CERTIFICATE",
        details: { certificate_id: row.id, issuer: row.issuer },
      }),
      Promise.resolve(revalidateCertificatePaths()),
    ]);

    return successResponse({ id: row.id });
  } catch (error) {
    return errorResponse(
      toErrorMessage(error, "Unable to create the certificate."),
    );
  }
}

export async function updateCertificateAction(
  id: string,
  input: unknown,
): Promise<ActionResponse<{ id: string }>> {
  const context = await getAdminContext();

  if (!context) {
    return errorResponse(
      "Your admin session is not authorized. Sign in again with two-factor authentication.",
    );
  }

  const parsedId = idSchema.safeParse(id);
  const parsed = certificateInputSchema.safeParse(input);

  if (!parsedId.success) {
    return errorResponse("A valid certificate id is required.");
  }

  if (!parsed.success) {
    return errorResponse(
      parsed.error.issues[0]?.message ?? "Invalid certificate data.",
    );
  }

  try {
    const repository = new CmsRepository(context.supabase);
    const row = await repository.updateCertificate(
      parsedId.data,
      toCertificateInsert(parsed.data),
    );

    await Promise.all([
      recordAudit(context.supabase, {
        action: "CERTIFICATE_UPDATED",
        entity: "CERTIFICATE",
        details: { certificate_id: row.id, issuer: row.issuer },
      }),
      Promise.resolve(revalidateCertificatePaths()),
    ]);

    return successResponse({ id: row.id });
  } catch (error) {
    return errorResponse(
      toErrorMessage(error, "Unable to update the certificate."),
    );
  }
}

export async function deleteCertificateAction(
  id: string,
): Promise<ActionResponse<null>> {
  const context = await getAdminContext();

  if (!context) {
    return errorResponse(
      "Your admin session is not authorized. Sign in again with two-factor authentication.",
    );
  }

  const parsedId = idSchema.safeParse(id);

  if (!parsedId.success) {
    return errorResponse("A valid certificate id is required.");
  }

  try {
    const repository = new CmsRepository(context.supabase);
    const existing = await repository.getCertificateById(parsedId.data);
    await repository.deleteCertificate(parsedId.data);

    await Promise.all([
      recordAudit(context.supabase, {
        action: "CERTIFICATE_DELETED",
        entity: "CERTIFICATE",
        severity: "WARNING",
        details: {
          certificate_id: parsedId.data,
          issuer: existing?.issuer ?? null,
        },
      }),
      Promise.resolve(revalidateCertificatePaths()),
    ]);

    return successResponse(null);
  } catch (error) {
    return errorResponse(
      toErrorMessage(error, "Unable to delete the certificate."),
    );
  }
}

export async function uploadPortfolioAssetAction(
  formData: FormData,
): Promise<ActionResponse<{ url: string; path: string }>> {
  const context = await getAdminContext();

  if (!context) {
    return errorResponse(
      "Your admin session is not authorized. Sign in again with two-factor authentication.",
    );
  }

  const file = formData.get("file");
  const folder = String(formData.get("folder") ?? "");

  if (!file || typeof file === "string") {
    return errorResponse("Select a WebP image to upload.");
  }

  if (file.type !== IMAGE_MIME) {
    return errorResponse("Only WebP images can be uploaded.");
  }

  if (file.size <= 0 || file.size > MAX_IMAGE_BYTES) {
    return errorResponse("Images must be 2 MB or smaller.");
  }

  if (!ALLOWED_ASSET_FOLDERS.has(folder)) {
    return errorResponse("Unknown asset folder.");
  }

  const path = `${folder}/${randomUUID()}.webp`;

  try {
    const repository = new CmsRepository(context.supabase);
    const url = await repository.uploadAsset(path, file, IMAGE_MIME);

    await Promise.all([
      recordAudit(context.supabase, {
        action: "ASSET_UPLOADED",
        entity: "SYSTEM",
        details: { path, folder, bytes: file.size },
      }),
      Promise.resolve(revalidatePath("/admin/projects")),
      Promise.resolve(revalidatePath("/admin/experiences")),
      Promise.resolve(revalidatePath("/admin/certificates")),
    ]);

    return successResponse({ url, path });
  } catch (error) {
    return errorResponse(toErrorMessage(error, "Unable to upload the image."));
  }
}

export async function deletePortfolioAssetAction(
  path: string,
): Promise<ActionResponse<null>> {
  const context = await getAdminContext();

  if (!context) {
    return errorResponse(
      "Your admin session is not authorized. Sign in again with two-factor authentication.",
    );
  }

  const safePath = path.trim();

  if (
    safePath.length === 0 ||
    !ALLOWED_ASSET_FOLDERS.has(safePath.split("/")[0])
  ) {
    return errorResponse("Unknown asset path.");
  }

  try {
    const repository = new CmsRepository(context.supabase);
    await repository.deleteAsset(safePath);

    await recordAudit(context.supabase, {
      action: "ASSET_DELETED",
      entity: "SYSTEM",
      details: { path: safePath },
    });

    return successResponse(null);
  } catch (error) {
    return errorResponse(toErrorMessage(error, "Unable to delete the image."));
  }
}

export async function replaceActiveCvAction(
  formData: FormData,
): Promise<ActionResponse<{ url: string }>> {
  const context = await getAdminContext();

  if (!context) {
    return errorResponse(
      "Your admin session is not authorized. Sign in again with two-factor authentication.",
    );
  }

  const file = formData.get("file");

  if (!file || typeof file === "string") {
    return errorResponse("Select a PDF file to upload.");
  }

  if (file.type !== PDF_MIME) {
    return errorResponse("The CV must be a PDF file.");
  }

  if (file.size <= 0 || file.size > MAX_CV_BYTES) {
    return errorResponse("The CV must be 5 MB or smaller.");
  }

  try {
    const repository = new CmsRepository(context.supabase);
    const url = await repository.uploadAsset(ACTIVE_CV_PATH, file, PDF_MIME);

    await Promise.all([
      recordAudit(context.supabase, {
        action: "CV_UPDATED",
        entity: "SYSTEM",
        details: { path: ACTIVE_CV_PATH, bytes: file.size },
      }),
      Promise.resolve(revalidatePath("/")),
      Promise.resolve(revalidatePath("/admin/settings")),
      Promise.resolve(revalidateTag("public-portfolio")),
      Promise.resolve(revalidateTag("cv")),
    ]);

    return successResponse({ url });
  } catch (error) {
    return errorResponse(toErrorMessage(error, "Unable to replace the CV."));
  }
}

export async function translateProjectAction(
  input: unknown,
): Promise<ActionResponse<ProjectTranslationFields>> {
  const context = await getAdminContext();

  if (!context) {
    return errorResponse(
      "Your admin session is not authorized. Sign in again with two-factor authentication.",
    );
  }

  const parsed = projectTranslationSourceSchema.safeParse(input);

  if (!parsed.success) {
    return errorResponse(
      parsed.error.issues[0]?.message ?? "Fill in the Indonesian fields first.",
    );
  }

  const rateLimit = aiTranslationRateLimiter.evaluate(context.userId);

  if (!rateLimit.allowed) {
    await recordAudit(context.supabase, {
      action: "RATE_LIMITED",
      entity: "AUTH",
      severity: "WARNING",
      details: { scope: "ai_translate", user_id: context.userId },
    });

    return errorResponse(
      `Too many translation requests. Try again in ${rateLimit.retryAfterSeconds} seconds.`,
    );
  }

  try {
    const service = new GeminiTranslationService();
    const translated = await service.translateProject(parsed.data);

    await recordAudit(context.supabase, {
      action: "AI_TRANSLATED",
      entity: "PROJECT",
      details: { user_id: context.userId, model: "gemini-2.5-flash" },
    });

    return successResponse(translated);
  } catch (error) {
    return errorResponse(
      toErrorMessage(error, "Unable to translate the project content."),
    );
  }
}

export async function translateExperienceAction(
  input: unknown,
): Promise<ActionResponse<ExperienceTranslationFields>> {
  const context = await getAdminContext();

  if (!context) {
    return errorResponse(
      "Your admin session is not authorized. Sign in again with two-factor authentication.",
    );
  }

  const parsed = experienceTranslationSourceSchema.safeParse(input);

  if (!parsed.success) {
    return errorResponse(
      parsed.error.issues[0]?.message ?? "Fill in the Indonesian fields first.",
    );
  }

  const rateLimit = aiTranslationRateLimiter.evaluate(context.userId);

  if (!rateLimit.allowed) {
    await recordAudit(context.supabase, {
      action: "RATE_LIMITED",
      entity: "AUTH",
      severity: "WARNING",
      details: { scope: "ai_translate", user_id: context.userId },
    });

    return errorResponse(
      `Too many translation requests. Try again in ${rateLimit.retryAfterSeconds} seconds.`,
    );
  }

  try {
    const service = new GeminiTranslationService();
    const translated = await service.translateExperience(parsed.data);

    await recordAudit(context.supabase, {
      action: "AI_TRANSLATED",
      entity: "EXPERIENCE",
      details: { user_id: context.userId, model: "gemini-2.5-flash" },
    });

    return successResponse(translated);
  } catch (error) {
    return errorResponse(
      toErrorMessage(error, "Unable to translate the experience content."),
    );
  }
}

export async function fetchGitHubMetadataAction(
  repoUrl: string,
): Promise<ActionResponse<GitHubRepoMetadata>> {
  const context = await getAdminContext();

  if (!context) {
    return errorResponse(
      "Your admin session is not authorized. Sign in again with two-factor authentication.",
    );
  }

  const value = typeof repoUrl === "string" ? repoUrl.trim() : "";

  if (value.length === 0) {
    return errorResponse("Enter a GitHub repository URL first.");
  }

  try {
    const service = new GitHubMetadataService();
    const metadata = await service.fetchRepository(value);

    await recordAudit(context.supabase, {
      action: "GITHUB_FETCHED",
      entity: "SYSTEM",
      details: { user_id: context.userId, repository: metadata.fullName },
    });

    return successResponse(metadata);
  } catch (error) {
    return errorResponse(
      toErrorMessage(error, "Unable to fetch the repository metadata."),
    );
  }
}

export async function exportBackupAction(): Promise<
  ActionResponse<BackupPayload>
> {
  const context = await getAdminContext();

  if (!context) {
    return errorResponse(
      "Your admin session is not authorized. Sign in again with two-factor authentication.",
    );
  }

  try {
    const repository = new CmsRepository(context.supabase);
    const snapshot = await repository.exportAll();
    const payload: BackupPayload = {
      version: 1,
      exported_at: new Date().toISOString(),
      projects: snapshot.projects,
      experiences: snapshot.experiences,
      certificates: snapshot.certificates,
    };

    await recordAudit(context.supabase, {
      action: "BACKUP_EXPORTED",
      entity: "SYSTEM",
      details: {
        projects: snapshot.projects.length,
        experiences: snapshot.experiences.length,
        certificates: snapshot.certificates.length,
      },
    });

    return successResponse(payload);
  } catch (error) {
    return errorResponse(toErrorMessage(error, "Unable to export the backup."));
  }
}

export async function restoreBackupAction(
  payload: unknown,
): Promise<ActionResponse<RestoreResult>> {
  const context = await getAdminContext();

  if (!context) {
    return errorResponse(
      "Your admin session is not authorized. Sign in again with two-factor authentication.",
    );
  }

  const parsed = backupPayloadSchema.safeParse(payload);

  if (!parsed.success) {
    return errorResponse(
      `Invalid backup file: ${parsed.error.issues[0]?.message ?? "schema mismatch."}`,
    );
  }

  try {
    const repository = new CmsRepository(context.supabase);
    const result = await repository.restoreAll({
      projects: parsed.data.projects.map(backupProjectToInsert),
      experiences: parsed.data.experiences.map(backupExperienceToInsert),
      certificates: parsed.data.certificates.map(backupCertificateToInsert),
    });

    await Promise.all([
      recordAudit(context.supabase, {
        action: "BACKUP_RESTORED",
        entity: "SYSTEM",
        severity: "WARNING",
        details: {
          projects: result.projects,
          experiences: result.experiences,
          certificates: result.certificates,
        },
      }),
      Promise.resolve(revalidatePath("/")),
      Promise.resolve(revalidatePath("/", "layout")),
      Promise.resolve(revalidatePath("/admin/projects")),
      Promise.resolve(revalidatePath("/admin/experiences")),
      Promise.resolve(revalidatePath("/admin/certificates")),
      Promise.resolve(revalidatePath("/admin/settings")),
      Promise.resolve(revalidateTag("public-portfolio")),
      Promise.resolve(revalidateTag("projects")),
      Promise.resolve(revalidateTag("experiences")),
      Promise.resolve(revalidateTag("certificates")),
      Promise.resolve(revalidateTag("cv")),
    ]);

    return successResponse(result);
  } catch (error) {
    return errorResponse(toErrorMessage(error, "Unable to restore the backup."));
  }
}
