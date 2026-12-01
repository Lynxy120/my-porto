import { z } from "zod";

const MAX_LONG_TEXT = 12000;
const MAX_LIST_ITEM = 2000;
const MAX_URL = 2048;

export const idSchema = z.string().uuid({ message: "A valid id is required." });

export const projectCategorySchema = z.enum(["AI & Data", "Backend", "Fullstack"]);
export const projectStatusSchema = z.enum(["draft", "published"]);
export const experienceTypeSchema = z.enum([
  "Competition",
  "Internship",
  "Organization",
]);

export const bilingualTextSchema = z.object({
  id: z.string().trim().max(MAX_LONG_TEXT),
  en: z.string().trim().max(MAX_LONG_TEXT),
});

export const bilingualListSchema = z.object({
  id: z.array(z.string().trim().max(MAX_LIST_ITEM)).max(30),
  en: z.array(z.string().trim().max(MAX_LIST_ITEM)).max(30),
});

export const metricsStripSchema = z.object({
  data_input: bilingualTextSchema,
  core_logic: bilingualTextSchema,
  impact: bilingualTextSchema,
});

export const optionalUrlSchema = z
  .string()
  .trim()
  .max(MAX_URL)
  .transform((value) => (value.length === 0 ? null : value))
  .refine((value) => value === null || /^https?:\/\/[^\s]+$/i.test(value), {
    message: "Enter a valid http(s) URL.",
  })
  .nullable();

export const galleryUrlSchema = z
  .string()
  .trim()
  .max(MAX_URL)
  .url({ message: "Every gallery item must be a valid URL." });

export const slugSchema = z
  .string()
  .trim()
  .min(1, { message: "Slug is required." })
  .max(120, { message: "Slug must be 120 characters or fewer." })
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
    message: "Use lowercase letters, numbers, and hyphens only.",
  });

const techStackSchema = z
  .array(z.string().trim().min(1).max(60))
  .max(50)
  .transform((items) => Array.from(new Set(items)));

export const projectInputSchema = z
  .object({
    title: bilingualTextSchema,
    slug: slugSchema,
    category: projectCategorySchema,
    summary: bilingualTextSchema,
    metrics_strip: metricsStripSchema,
    problem_data: bilingualTextSchema,
    pipeline_logic: bilingualTextSchema,
    impact_result: bilingualTextSchema,
    tech_stack: techStackSchema,
    github_url: optionalUrlSchema,
    demo_url: optionalUrlSchema,
    thumbnail_url: optionalUrlSchema,
    gallery_urls: z.array(galleryUrlSchema).max(12),
    is_featured: z.boolean(),
    status: projectStatusSchema,
    sort_order: z.coerce.number().int().min(0).max(100000),
  })
  .refine(
    (value) => value.title.id.length > 0 || value.title.en.length > 0,
    { message: "Provide the project title in Indonesian or English.", path: ["title"] },
  );

export const experienceInputSchema = z.object({
  role_title: bilingualTextSchema,
  organization: z.string().trim().min(1, { message: "Organization is required." }).max(200),
  type: experienceTypeSchema,
  period: z.string().trim().min(1, { message: "Period is required." }).max(120),
  highlights: bilingualListSchema,
  tags: z
    .array(z.string().trim().min(1).max(60))
    .max(30)
    .transform((items) => Array.from(new Set(items))),
  image_url: optionalUrlSchema,
  sort_order: z.coerce.number().int().min(0).max(100000),
});

export const certificateInputSchema = z.object({
  title: bilingualTextSchema,
  issuer: z.string().trim().min(1, { message: "Issuer is required." }).max(200),
  issue_date: z.string().trim().min(1, { message: "Issue date is required." }).max(120),
  credential_url: optionalUrlSchema,
  image_url: z
    .string()
    .trim()
    .max(MAX_URL)
    .url({ message: "Upload a certificate image before saving." }),
  sort_order: z.coerce.number().int().min(0).max(100000),
});

export const projectTranslationSourceSchema = z.object({
  title: bilingualTextSchema,
  summary: bilingualTextSchema,
  metrics_strip: metricsStripSchema,
  problem_data: bilingualTextSchema,
  pipeline_logic: bilingualTextSchema,
  impact_result: bilingualTextSchema,
});

export const experienceTranslationSourceSchema = z.object({
  role_title: bilingualTextSchema,
  highlights: bilingualListSchema,
});

const jsonFieldSchema = z.any();

export const backupProjectSchema = z.object({
  id: z.string().uuid(),
  title: jsonFieldSchema,
  slug: z.string(),
  category: projectCategorySchema,
  summary: jsonFieldSchema,
  metrics_strip: jsonFieldSchema,
  problem_data: jsonFieldSchema,
  pipeline_logic: jsonFieldSchema,
  impact_result: jsonFieldSchema,
  tech_stack: z.array(z.string()),
  github_url: z.string().nullable(),
  demo_url: z.string().nullable(),
  thumbnail_url: z.string().nullable(),
  gallery_urls: z.array(z.string()),
  is_featured: z.boolean(),
  status: projectStatusSchema,
  sort_order: z.number().int(),
  created_at: z.string(),
  updated_at: z.string(),
});

export const backupExperienceSchema = z.object({
  id: z.string().uuid(),
  role_title: jsonFieldSchema,
  organization: z.string(),
  type: experienceTypeSchema,
  period: z.string(),
  highlights: jsonFieldSchema,
  tags: z.array(z.string()),
  image_url: z.string().nullable(),
  sort_order: z.number().int(),
  created_at: z.string(),
});

export const backupCertificateSchema = z.object({
  id: z.string().uuid(),
  title: jsonFieldSchema,
  issuer: z.string(),
  issue_date: z.string(),
  credential_url: z.string().nullable(),
  image_url: z.string(),
  sort_order: z.number().int(),
  created_at: z.string(),
});

export const backupPayloadSchema = z.object({
  version: z.number().int().positive(),
  exported_at: z.string(),
  projects: z.array(backupProjectSchema),
  experiences: z.array(backupExperienceSchema),
  certificates: z.array(backupCertificateSchema),
});

export type ProjectInput = z.infer<typeof projectInputSchema>;
export type ExperienceInput = z.infer<typeof experienceInputSchema>;
export type CertificateInput = z.infer<typeof certificateInputSchema>;
export type ProjectTranslationSource = z.infer<
  typeof projectTranslationSourceSchema
>;
export type ExperienceTranslationSource = z.infer<
  typeof experienceTranslationSourceSchema
>;
export type BackupPayload = z.infer<typeof backupPayloadSchema>;
export type BackupProject = z.infer<typeof backupProjectSchema>;
export type BackupExperience = z.infer<typeof backupExperienceSchema>;
export type BackupCertificate = z.infer<typeof backupCertificateSchema>;
