import type { BilingualList, BilingualText } from "@/types/common";
import type {
  CertificateRow,
  ExperienceRow,
  Json,
  MetricsStrip,
  ProjectRow,
} from "@/types/database";
import type {
  CertificateInput,
  ExperienceInput,
  ProjectInput,
} from "@/validators/cms.validator";

function isRecord(value: Json): value is Record<string, Json | undefined> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function asBilingualText(value: Json): BilingualText {
  if (!isRecord(value)) {
    return { id: "", en: "" };
  }

  return {
    id: typeof value.id === "string" ? value.id : "",
    en: typeof value.en === "string" ? value.en : "",
  };
}

export function asBilingualList(value: Json): BilingualList {
  if (!isRecord(value)) {
    return { id: [], en: [] };
  }

  const read = (input: Json | undefined): string[] =>
    Array.isArray(input)
      ? input.filter((item): item is string => typeof item === "string")
      : [];

  return { id: read(value.id), en: read(value.en) };
}

export function asMetricsStrip(value: Json): MetricsStrip {
  if (!isRecord(value)) {
    return {
      data_input: { id: "", en: "" },
      core_logic: { id: "", en: "" },
      impact: { id: "", en: "" },
    };
  }

  return {
    data_input: asBilingualText(value.data_input ?? null),
    core_logic: asBilingualText(value.core_logic ?? null),
    impact: asBilingualText(value.impact ?? null),
  };
}

export function projectRowToInput(row: ProjectRow): ProjectInput {
  return {
    title: asBilingualText(row.title),
    slug: row.slug,
    category: row.category,
    summary: asBilingualText(row.summary),
    metrics_strip: asMetricsStrip(row.metrics_strip),
    problem_data: asBilingualText(row.problem_data),
    pipeline_logic: asBilingualText(row.pipeline_logic),
    impact_result: asBilingualText(row.impact_result),
    tech_stack: row.tech_stack,
    github_url: row.github_url,
    demo_url: row.demo_url,
    thumbnail_url: row.thumbnail_url,
    gallery_urls: row.gallery_urls,
    is_featured: row.is_featured,
    status: row.status,
    sort_order: row.sort_order,
  };
}

export function experienceRowToInput(row: ExperienceRow): ExperienceInput {
  return {
    role_title: asBilingualText(row.role_title),
    organization: row.organization,
    type: row.type,
    period: row.period,
    highlights: asBilingualList(row.highlights),
    tags: row.tags,
    image_url: row.image_url,
    sort_order: row.sort_order,
  };
}

export function certificateRowToInput(row: CertificateRow): CertificateInput {
  return {
    title: asBilingualText(row.title),
    issuer: row.issuer,
    issue_date: row.issue_date,
    credential_url: row.credential_url,
    image_url: row.image_url,
    sort_order: row.sort_order,
  };
}
