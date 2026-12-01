"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Loader2Icon,
  PencilIcon,
  StarIcon,
  Trash2Icon,
} from "lucide-react";
import { toast } from "sonner";
import {
  deleteProjectAction,
  setProjectFeaturedAction,
  setProjectStatusAction,
} from "@/actions/cms.actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { ProjectRow } from "@/types/database";

interface ProjectsTableProps {
  projects: ProjectRow[];
}

function projectTitle(project: ProjectRow): string {
  const title = project.title;

  if (title && typeof title === "object" && !Array.isArray(title)) {
    const record = title as Record<string, unknown>;
    const en = typeof record.en === "string" ? record.en : "";
    const id = typeof record.id === "string" ? record.id : "";
    return en || id || project.slug;
  }

  return project.slug;
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
  }).format(new Date(value));
}

export function ProjectsTable({ projects }: ProjectsTableProps) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const [busyId, setBusyId] = useState<string | null>(null);

  function run(
    project: ProjectRow,
    task: () => Promise<{ success: boolean; error?: string }>,
    successMessage: string,
  ) {
    setBusyId(project.id);

    startTransition(async () => {
      const result = await task();

      if (!result.success) {
        toast.error(result.error ?? "The action could not be completed.");
        setBusyId(null);
        return;
      }

      toast.success(successMessage);
      router.refresh();
      setBusyId(null);
    });
  }

  function handleToggleStatus(project: ProjectRow) {
    const nextStatus = project.status === "published" ? "draft" : "published";
    run(
      project,
      () => setProjectStatusAction(project.id, nextStatus),
      nextStatus === "published" ? "Project published." : "Project moved to draft.",
    );
  }

  function handleToggleFeatured(project: ProjectRow) {
    run(
      project,
      () => setProjectFeaturedAction(project.id, !project.is_featured),
      project.is_featured
        ? "Project removed from featured."
        : "Project marked as featured.",
    );
  }

  function handleDelete(project: ProjectRow) {
    const confirmed = window.confirm(
      `Delete "${projectTitle(project)}"? This cannot be undone.`,
    );

    if (!confirmed) {
      return;
    }

    run(project, () => deleteProjectAction(project.id), "Project deleted.");
  }

  if (projects.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white/50 p-10 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900/40 dark:text-slate-400">
        No projects match the current filters. Create one to get started.
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-white/60 bg-white/70 shadow-sm backdrop-blur-md dark:border-sky-500/10 dark:bg-slate-900/60">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[860px] text-left text-sm">
          <thead className="border-b border-slate-200/80 bg-slate-50/80 text-xs tracking-wide text-slate-500 uppercase dark:border-slate-800 dark:bg-slate-950/40 dark:text-slate-400">
            <tr>
              <th className="px-4 py-3 font-medium">Project</th>
              <th className="px-4 py-3 font-medium">Category</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Featured</th>
              <th className="px-4 py-3 font-medium">Sort</th>
              <th className="px-4 py-3 font-medium">Updated</th>
              <th className="px-4 py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800">
            {projects.map((project) => {
              const busy = busyId === project.id;

              return (
                <tr
                  key={project.id}
                  className="align-middle transition-colors hover:bg-sky-50/50 dark:hover:bg-sky-500/5"
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {project.thumbnail_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={project.thumbnail_url}
                          alt=""
                          className="h-10 w-10 rounded-lg object-cover ring-1 ring-slate-200 dark:ring-slate-700"
                        />
                      ) : (
                        <div className="h-10 w-10 rounded-lg bg-slate-100 dark:bg-slate-800" />
                      )}
                      <div className="min-w-0">
                        <p className="truncate font-medium text-slate-900 dark:text-slate-100">
                          {projectTitle(project)}
                        </p>
                        <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                          /{project.slug}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-400">
                    {project.category}
                  </td>
                  <td className="px-4 py-3">
                    <Badge
                      variant="secondary"
                      className={
                        project.status === "published"
                          ? "bg-emerald-500/10 text-emerald-700 ring-1 ring-emerald-500/20 dark:bg-emerald-500/15 dark:text-emerald-300"
                          : "bg-amber-500/10 text-amber-700 ring-1 ring-amber-500/20 dark:bg-amber-500/15 dark:text-amber-300"
                      }
                    >
                      {project.status}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      disabled={busy}
                      onClick={() => handleToggleFeatured(project)}
                      aria-label={
                        project.is_featured
                          ? "Remove from featured"
                          : "Mark as featured"
                      }
                      className={
                        project.is_featured
                          ? "text-amber-500 hover:text-amber-600"
                          : "text-slate-400 hover:text-amber-500"
                      }
                    >
                      <StarIcon
                        className="size-4"
                        fill={project.is_featured ? "currentColor" : "none"}
                      />
                    </Button>
                  </td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-400">
                    {project.sort_order}
                  </td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-400">
                    {formatDate(project.updated_at)}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1.5">
                      {busy ? (
                        <Loader2Icon className="size-4 animate-spin text-sky-500" />
                      ) : null}
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={busy}
                        onClick={() => handleToggleStatus(project)}
                      >
                        {project.status === "published" ? "Unpublish" : "Publish"}
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        nativeButton={false}
                        render={<Link href={`/admin/projects/${project.id}`} />}
                        aria-label="Edit project"
                      >
                        <PencilIcon className="size-4" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        disabled={busy}
                        onClick={() => handleDelete(project)}
                        aria-label="Delete project"
                        className="text-rose-500 hover:text-rose-600"
                      >
                        <Trash2Icon className="size-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
