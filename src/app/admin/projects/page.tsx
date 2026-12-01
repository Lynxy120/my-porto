import Link from "next/link";
import { FolderIcon, PlusIcon, SearchIcon } from "lucide-react";
import { getAuthContext } from "@/lib/supabase/server";
import { CmsRepository } from "@/repositories/cms.repository";
import { ProjectsTable } from "@/components/admin/projects-table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { selectClass } from "@/components/admin/form-styles";
import { cn } from "@/lib/utils";
import type { ProjectCategory, ProjectStatus } from "@/types/database";

export const dynamic = "force-dynamic";

interface ProjectsPageProps {
  searchParams: Promise<{
    status?: string;
    category?: string;
    q?: string;
  }>;
}

const CATEGORIES: ProjectCategory[] = ["AI & Data", "Backend", "Fullstack"];

function resolveStatus(value: string | undefined): ProjectStatus | undefined {
  return value === "draft" || value === "published" ? value : undefined;
}

function resolveCategory(
  value: string | undefined,
): ProjectCategory | undefined {
  return CATEGORIES.find((category) => category === value);
}

const fieldClass =
  "h-9 bg-white/80 text-slate-900 placeholder:text-slate-400 dark:bg-slate-950/50 dark:text-slate-100";

export default async function AdminProjectsPage({
  searchParams,
}: ProjectsPageProps) {
  const params = await searchParams;
  const { supabase } = await getAuthContext();
  const repository = new CmsRepository(supabase);
  const projects = await repository.listProjects({
    status: resolveStatus(params.status),
    category: resolveCategory(params.category),
    search: params.q?.trim() || undefined,
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-sky-500/10 text-sky-600 ring-1 ring-sky-500/20 dark:bg-sky-500/15 dark:text-sky-300">
            <FolderIcon className="size-5" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
              Projects
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Manage bilingual case studies, publishing state, and featured
              ordering.
            </p>
          </div>
        </div>

        <Button
          className="h-9 gap-1.5 bg-gradient-to-r from-sky-400 via-blue-500 to-indigo-500 text-white shadow-lg shadow-sky-500/25 hover:opacity-95"
          nativeButton={false}
          render={<Link href="/admin/projects/new" />}
        >
          <PlusIcon className="size-4" />
          New project
        </Button>
      </div>

      <form className="flex flex-col gap-2 rounded-2xl border border-white/60 bg-white/70 p-3 backdrop-blur-md dark:border-sky-500/10 dark:bg-slate-900/60 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
          <Input
            name="q"
            defaultValue={params.q ?? ""}
            placeholder="Search title or slug..."
            className={cn(fieldClass, "pl-9")}
          />
        </div>
        <select
          name="status"
          defaultValue={params.status ?? ""}
          className={cn(selectClass, fieldClass, "sm:w-40")}
        >
          <option value="">All statuses</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
        </select>
        <select
          name="category"
          defaultValue={params.category ?? ""}
          className={cn(selectClass, fieldClass, "sm:w-44")}
        >
          <option value="">All categories</option>
          {CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
        <div className="flex gap-2">
          <Button type="submit" className="h-9">
            Filter
          </Button>
          <Button
            type="button"
            variant="outline"
            className="h-9"
            nativeButton={false}
            render={<Link href="/admin/projects" />}
          >
            Reset
          </Button>
        </div>
      </form>

      <ProjectsTable projects={projects} />
    </div>
  );
}
