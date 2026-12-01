"use client";

import { useState, useTransition, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeftIcon,
  FolderGit2Icon,
  Loader2Icon,
  SaveIcon,
  SparklesIcon,
} from "lucide-react";
import { toast } from "sonner";
import {
  createProjectAction,
  fetchGitHubMetadataAction,
  translateProjectAction,
  updateProjectAction,
} from "@/actions/cms.actions";
import {
  BilingualTextInput,
  LinesInput,
  compactList,
  selectClass,
  trimBilingualText,
} from "@/components/admin/form-fields";
import { ImageUploader } from "@/components/admin/image-uploader";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import type { ProjectInput } from "@/validators/cms.validator";

interface ProjectFormProps {
  mode: "create" | "edit";
  projectId?: string;
  initialValue?: ProjectInput;
}

const fieldClass =
  "bg-white/80 text-slate-900 placeholder:text-slate-400 dark:bg-slate-950/50 dark:text-slate-100";

function emptyProjectInput(): ProjectInput {
  return {
    title: { id: "", en: "" },
    slug: "",
    category: "Backend",
    summary: { id: "", en: "" },
    metrics_strip: {
      data_input: { id: "", en: "" },
      core_logic: { id: "", en: "" },
      impact: { id: "", en: "" },
    },
    problem_data: { id: "", en: "" },
    pipeline_logic: { id: "", en: "" },
    impact_result: { id: "", en: "" },
    tech_stack: [],
    github_url: null,
    demo_url: null,
    thumbnail_url: null,
    gallery_urls: [],
    is_featured: false,
    status: "draft",
    sort_order: 0,
  };
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120);
}

function humanize(value: string): string {
  return value
    .replace(/[-_]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

function formatTech(value: string): string {
  if (/[a-z]/.test(value) && (value.includes("-") || value === value.toLowerCase())) {
    return humanize(value);
  }

  return value;
}

interface SectionProps {
  title: string;
  description: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}

function Section({ title, description, action, children }: SectionProps) {
  return (
    <Card className="border-white/60 bg-white/70 backdrop-blur-md dark:border-sky-500/10 dark:bg-slate-900/60">
      <CardHeader className="gap-1">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <CardTitle className="text-base">{title}</CardTitle>
            <CardDescription>{description}</CardDescription>
          </div>
          {action}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">{children}</CardContent>
    </Card>
  );
}

export function ProjectForm({ mode, projectId, initialValue }: ProjectFormProps) {
  const router = useRouter();
  const [form, setForm] = useState<ProjectInput>(
    initialValue ?? emptyProjectInput(),
  );
  const [isSaving, startSaving] = useTransition();
  const [isFetching, startFetching] = useTransition();
  const [isTranslating, startTranslating] = useTransition();

  function update<K extends keyof ProjectInput>(
    key: K,
    value: ProjectInput[K],
  ) {
    setForm((previous) => ({ ...previous, [key]: value }));
  }

  function handleGenerateSlug() {
    const source = form.title.en || form.title.id;

    if (!source.trim()) {
      toast.error("Write the project title first.");
      return;
    }

    update("slug", slugify(source));
  }

  function handleGitHubFetch() {
    const url = form.github_url?.trim() ?? "";

    if (!url) {
      toast.error("Paste a GitHub repository URL first.");
      return;
    }

    startFetching(async () => {
      const result = await fetchGitHubMetadataAction(url);

      if (!result.success || !result.data) {
        toast.error(result.error ?? "Unable to fetch the repository.");
        return;
      }

      const metadata = result.data;
      const title = humanize(metadata.name);
      const summary = metadata.description ?? "";
      const stack = Array.from(
        new Set(
          [metadata.primaryLanguage, ...metadata.topics].filter(
            (value): value is string => Boolean(value),
          ),
        ),
      ).map(formatTech);

      setForm((previous) => ({
        ...previous,
        title: { id: previous.title.id || title, en: title },
        summary: { id: previous.summary.id || summary, en: summary },
        slug: previous.slug || slugify(title),
        tech_stack: stack,
        github_url: metadata.htmlUrl,
        demo_url: metadata.homepage ?? previous.demo_url,
      }));

      toast.success(`Imported ${metadata.fullName} from GitHub.`);
    });
  }

  function handleAutoTranslate() {
    const source = {
      title: form.title,
      summary: form.summary,
      metrics_strip: form.metrics_strip,
      problem_data: form.problem_data,
      pipeline_logic: form.pipeline_logic,
      impact_result: form.impact_result,
    };

    startTranslating(async () => {
      const result = await translateProjectAction(source);

      if (!result.success || !result.data) {
        toast.error(result.error ?? "Unable to translate the content.");
        return;
      }

      setForm((previous) => ({
        ...previous,
        title: result.data!.title,
        summary: result.data!.summary,
        metrics_strip: result.data!.metrics_strip,
        problem_data: result.data!.problem_data,
        pipeline_logic: result.data!.pipeline_logic,
        impact_result: result.data!.impact_result,
      }));

      toast.success("English fields updated. Review them before saving.");
    });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const normalized: ProjectInput = {
      ...form,
      title: trimBilingualText(form.title),
      summary: trimBilingualText(form.summary),
      metrics_strip: {
        data_input: trimBilingualText(form.metrics_strip.data_input),
        core_logic: trimBilingualText(form.metrics_strip.core_logic),
        impact: trimBilingualText(form.metrics_strip.impact),
      },
      problem_data: trimBilingualText(form.problem_data),
      pipeline_logic: trimBilingualText(form.pipeline_logic),
      impact_result: trimBilingualText(form.impact_result),
      tech_stack: compactList(form.tech_stack),
      gallery_urls: form.gallery_urls.filter((url) => url.trim().length > 0),
      slug: form.slug.trim(),
    };

    startSaving(async () => {
      const result =
        mode === "create"
          ? await createProjectAction(normalized)
          : await updateProjectAction(projectId ?? "", normalized);

      if (!result.success) {
        toast.error(result.error ?? "Unable to save the project.");
        return;
      }

      toast.success(mode === "create" ? "Project created." : "Project updated.");
      router.push("/admin/projects");
      router.refresh();
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-2">
          <Link
            href="/admin/projects"
            className="inline-flex items-center gap-1 text-sm font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
          >
            <ArrowLeftIcon className="size-4" />
            Back to projects
          </Link>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
            {mode === "create" ? "New project" : "Edit project"}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Compose the case study, translate the English copy, and attach WebP
            visuals.
          </p>
        </div>

        <Button
          type="submit"
          disabled={isSaving}
          className="h-10 bg-gradient-to-r from-sky-400 via-blue-500 to-indigo-500 px-5 text-white shadow-lg shadow-sky-500/25 hover:opacity-95"
        >
          {isSaving ? (
            <Loader2Icon className="size-4 animate-spin" />
          ) : (
            <SaveIcon className="size-4" />
          )}
          {isSaving
            ? "Saving..."
            : mode === "create"
              ? "Create project"
              : "Save changes"}
        </Button>
      </div>

      <Section
        title="GitHub import"
        description="Pull the repository title, description, primary language, and topics automatically."
        action={
          <Button
            type="button"
            variant="outline"
            disabled={isFetching}
            onClick={handleGitHubFetch}
            className="gap-1.5"
          >
            {isFetching ? (
              <Loader2Icon className="size-4 animate-spin" />
            ) : (
              <FolderGit2Icon className="size-4" />
            )}
            {isFetching ? "Fetching..." : "Auto-fill from GitHub"}
          </Button>
        }
      >
        <div className="space-y-2">
          <Label htmlFor="github_url">Repository URL</Label>
          <Input
            id="github_url"
            value={form.github_url ?? ""}
            onChange={(event) =>
              update(
                "github_url",
                event.target.value.length > 0 ? event.target.value : null,
              )
            }
            placeholder="https://github.com/owner/repo"
            className={cn("h-9", fieldClass)}
          />
        </div>
      </Section>

      <Section
        title="Basics"
        description="Bilingual title, slug, classification, and publishing controls."
      >
        <BilingualTextInput
          label="Project title"
          value={form.title}
          onChange={(value) => update("title", value)}
        />

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-2 sm:col-span-2">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="slug">Slug</Label>
              <button
                type="button"
                onClick={handleGenerateSlug}
                className="text-xs font-medium text-sky-600 hover:text-sky-700 dark:text-sky-400 dark:hover:text-sky-300"
              >
                Generate from title
              </button>
            </div>
            <Input
              id="slug"
              value={form.slug}
              onChange={(event) => update("slug", event.target.value)}
              placeholder="my-project-slug"
              className={cn("h-9", fieldClass)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="category">Category</Label>
            <select
              id="category"
              value={form.category}
              onChange={(event) =>
                update("category", event.target.value as ProjectInput["category"])
              }
              className={cn(selectClass, fieldClass)}
            >
              <option value="AI & Data">AI &amp; Data</option>
              <option value="Backend">Backend</option>
              <option value="Fullstack">Fullstack</option>
            </select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="status">Status</Label>
            <select
              id="status"
              value={form.status}
              onChange={(event) =>
                update("status", event.target.value as ProjectInput["status"])
              }
              className={cn(selectClass, fieldClass)}
            >
              <option value="draft">Draft</option>
              <option value="published">Published</option>
            </select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="sort_order">Sort order</Label>
            <Input
              id="sort_order"
              type="number"
              min={0}
              value={form.sort_order}
              onChange={(event) =>
                update(
                  "sort_order",
                  Number.parseInt(event.target.value, 10) || 0,
                )
              }
              className={cn("h-9", fieldClass)}
            />
          </div>

          <label className="flex items-center gap-2 self-end rounded-lg border border-slate-200/70 bg-white/60 px-3 py-2 text-sm text-slate-700 dark:border-sky-500/20 dark:bg-slate-950/40 dark:text-slate-200">
            <input
              type="checkbox"
              checked={form.is_featured}
              onChange={(event) => update("is_featured", event.target.checked)}
              className="size-4 accent-sky-500"
            />
            Featured project
          </label>
        </div>
      </Section>

      <Section
        title="Summary & metrics strip"
        description="One or two sentence summary plus the three highlight boxes shown on the detail page."
      >
        <BilingualTextInput
          label="Summary"
          value={form.summary}
          onChange={(value) => update("summary", value)}
          multiline
          rows={2}
        />

        <div className="grid gap-4 lg:grid-cols-3">
          <BilingualTextInput
            label="Data input"
            hint="Metrics strip 1"
            value={form.metrics_strip.data_input}
            onChange={(value) =>
              update("metrics_strip", {
                ...form.metrics_strip,
                data_input: value,
              })
            }
            multiline
            rows={2}
          />
          <BilingualTextInput
            label="Core logic / model"
            hint="Metrics strip 2"
            value={form.metrics_strip.core_logic}
            onChange={(value) =>
              update("metrics_strip", {
                ...form.metrics_strip,
                core_logic: value,
              })
            }
            multiline
            rows={2}
          />
          <BilingualTextInput
            label="Measured impact"
            hint="Metrics strip 3"
            value={form.metrics_strip.impact}
            onChange={(value) =>
              update("metrics_strip", { ...form.metrics_strip, impact: value })
            }
            multiline
            rows={2}
          />
        </div>
      </Section>

      <Section
        title="Case study narrative"
        description="Write the Indonesian copy, then run the human-in-the-loop translator to draft the English version."
        action={
          <Button
            type="button"
            variant="outline"
            disabled={isTranslating}
            onClick={handleAutoTranslate}
            className="gap-1.5"
          >
            {isTranslating ? (
              <Loader2Icon className="size-4 animate-spin" />
            ) : (
              <SparklesIcon className="size-4" />
            )}
            {isTranslating ? "Translating..." : "Auto-Translate ke EN"}
          </Button>
        }
      >
        <BilingualTextInput
          label="Problem & data input"
          value={form.problem_data}
          onChange={(value) => update("problem_data", value)}
          multiline
          rows={4}
        />
        <BilingualTextInput
          label="Data pipeline & backend logic"
          value={form.pipeline_logic}
          onChange={(value) => update("pipeline_logic", value)}
          multiline
          rows={4}
        />
        <BilingualTextInput
          label="Impact & results"
          value={form.impact_result}
          onChange={(value) => update("impact_result", value)}
          multiline
          rows={4}
        />
      </Section>

      <Section
        title="Tech stack & links"
        description="Used for the tech pills. GitHub and demo links open from the public case study."
      >
        <LinesInput
          label="Tech stack"
          value={form.tech_stack}
          onChange={(value) => update("tech_stack", value)}
          placeholder={"Python\nFastAPI\nPostgreSQL"}
        />

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="demo_url">Live demo URL</Label>
            <Input
              id="demo_url"
              value={form.demo_url ?? ""}
              onChange={(event) =>
                update(
                  "demo_url",
                  event.target.value.length > 0 ? event.target.value : null,
                )
              }
              placeholder="https://your-demo.vercel.app"
              className={cn("h-9", fieldClass)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="github_link">GitHub URL</Label>
            <Input
              id="github_link"
              value={form.github_url ?? ""}
              onChange={(event) =>
                update(
                  "github_url",
                  event.target.value.length > 0 ? event.target.value : null,
                )
              }
              placeholder="https://github.com/owner/repo"
              className={cn("h-9", fieldClass)}
            />
          </div>
        </div>
      </Section>

      <Section
        title="Media"
        description="Thumbnail and gallery images are compressed to WebP in the browser before upload."
      >
        <ImageUploader
          folder="projects"
          label="Thumbnail"
          value={form.thumbnail_url ? [form.thumbnail_url] : []}
          onChange={(urls) => update("thumbnail_url", urls[0] ?? null)}
        />
        <ImageUploader
          folder="projects"
          label="Gallery"
          multiple
          maxFiles={8}
          value={form.gallery_urls}
          onChange={(urls) => update("gallery_urls", urls)}
        />
      </Section>

      <div className="flex justify-end pb-4">
        <Button
          type="submit"
          disabled={isSaving}
          className="h-10 bg-gradient-to-r from-sky-400 via-blue-500 to-indigo-500 px-5 text-white shadow-lg shadow-sky-500/25 hover:opacity-95"
        >
          {isSaving ? (
            <Loader2Icon className="size-4 animate-spin" />
          ) : (
            <SaveIcon className="size-4" />
          )}
          {isSaving
            ? "Saving..."
            : mode === "create"
              ? "Create project"
              : "Save changes"}
        </Button>
      </div>
    </form>
  );
}
