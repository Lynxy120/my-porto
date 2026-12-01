"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { ArrowUpRightIcon, ExternalLinkIcon, ImageIcon, LayersIcon, XIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/public/language-provider";
import { asBilingualText, asMetricsStrip } from "@/lib/cms-mappers";
import type { ProjectRow } from "@/types/database";

interface ProjectsSectionProps {
  projects: ProjectRow[];
}

export function ProjectsSection({ projects }: ProjectsSectionProps) {
  const { locale, t } = useLanguage();
  const [activeTag, setActiveTag] = useState<string>("all");
  const [activeProject, setActiveProject] = useState<ProjectRow | null>(null);

  const allTags = useMemo(() => {
    const tags = new Set<string>();
    projects.forEach((project) => project.tech_stack.forEach((tag) => tags.add(tag)));
    return ["all", ...Array.from(tags).sort()];
  }, [projects]);

  const filtered = useMemo(
    () => (activeTag === "all" ? projects : projects.filter((project) => project.tech_stack.includes(activeTag))),
    [projects, activeTag],
  );

  return (
    <section id="projects" className="scroll-mt-24 px-4 py-16 sm:px-6 sm:py-20">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-sky-600 dark:text-sky-400">
              {t("Proyek", "Projects")}
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              {t("Karya pilihan & studi kasus", "Featured work & case studies")}
            </h2>
          </div>
          <p className="max-w-md text-sm text-slate-500 dark:text-slate-400">
            {t(
              "Dari REST API dan aplikasi mobile hingga pipeline AI multimodal dan otomasi pembayaran.",
              "From REST APIs and mobile apps to multimodal AI pipelines and payment automation.",
            )}
          </p>
        </div>

        {projects.length === 0 ? (
          <div className="mt-8 overflow-hidden rounded-2xl border border-dashed border-sky-400/30 bg-white/55 p-10 text-center backdrop-blur-xl dark:border-sky-400/20 dark:bg-slate-900/45">
            <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-sky-500/10 text-sky-600 dark:text-sky-300">
              <LayersIcon className="size-6" />
            </span>
            <h3 className="mt-4 text-base font-semibold text-slate-900 dark:text-white">
              {t("Proyek sedang disiapkan", "Projects are being prepared")}
            </h3>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-500 dark:text-slate-400">
              {t(
                "Studi kasus terpilih akan segera tampil di sini. Sementara itu, jelajahi repo publik saya di GitHub.",
                "Selected case studies will appear here soon. In the meantime, explore my public repos on GitHub.",
              )}
            </p>
            <a
              href="https://github.com/Lynxy120"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-sky-500/25 transition hover:-translate-y-0.5"
            >
              {t("Buka GitHub", "Open GitHub")}
              <ArrowUpRightIcon className="size-4" />
            </a>
          </div>
        ) : (
          <>
            <div className="mt-7 flex flex-wrap gap-2">
              {allTags.map((tag) => {
                const active = activeTag === tag;
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => setActiveTag(tag)}
                    aria-pressed={active}
                    className={
                      active
                        ? "rounded-full bg-gradient-to-r from-sky-500 to-blue-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-md shadow-sky-500/25"
                        : "rounded-full border border-white/70 bg-white/60 px-3.5 py-1.5 text-xs font-semibold text-slate-600 backdrop-blur-md transition hover:border-sky-400/40 hover:text-sky-600 dark:border-sky-400/15 dark:bg-slate-900/55 dark:text-slate-300 dark:hover:text-sky-300"
                    }
                  >
                    {tag === "all" ? t("Semua", "All") : tag}
                  </button>
                );
              })}
            </div>

            {filtered.length === 0 ? (
              <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white/50 p-10 text-center text-sm text-slate-500 backdrop-blur-md dark:border-slate-700 dark:bg-slate-900/40 dark:text-slate-400">
                {t("Belum ada proyek untuk filter ini.", "No projects for this filter.")}
              </div>
            ) : (
              <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {filtered.map((project) => {
                  const title = asBilingualText(project.title);
                  const summary = asBilingualText(project.summary);
                  const titleText = locale === "id" ? title.id || title.en : title.en || title.id;
                  const summaryText = locale === "id" ? summary.id || summary.en : summary.en || summary.id;

                  return (
                    <article
                      key={project.id}
                      className="group flex flex-col overflow-hidden rounded-2xl border border-white/70 bg-white/65 shadow-[0_22px_60px_-45px_rgba(2,132,199,0.55)] backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:shadow-[0_30px_70px_-40px_rgba(2,132,199,0.55)] dark:border-sky-400/15 dark:bg-slate-900/55"
                    >
                      <button type="button" onClick={() => setActiveProject(project)} className="relative block w-full text-left">
                        <div className="relative aspect-video w-full overflow-hidden bg-gradient-to-br from-sky-100 to-indigo-100 dark:from-slate-800 dark:to-slate-900">
                          {project.thumbnail_url ? (
                            <Image
                              src={project.thumbnail_url}
                              alt={titleText}
                              fill
                              className="object-cover transition duration-500 group-hover:scale-105"
                              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                            />
                          ) : (
                            <div className="flex h-full flex-col items-center justify-center gap-2 text-slate-400">
                              <ImageIcon className="size-7" />
                              <span className="text-[10px] font-medium uppercase tracking-wider">No preview</span>
                            </div>
                          )}
                          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-slate-950/10 to-transparent opacity-80" />
                          <span className="absolute left-3 top-3 rounded-full border border-white/30 bg-white/20 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white backdrop-blur-md">
                            {project.category}
                          </span>
                          <span className="absolute bottom-3 right-3 grid size-9 place-items-center rounded-full border border-white/30 bg-white/20 text-white opacity-0 backdrop-blur-md transition group-hover:opacity-100">
                            <ArrowUpRightIcon className="size-4" />
                          </span>
                          <h3 className="absolute bottom-3 left-3 right-14 line-clamp-2 text-sm font-bold leading-snug text-white drop-shadow">
                            {titleText}
                          </h3>
                        </div>
                      </button>

                      <div className="flex flex-1 flex-col p-4">
                        <p className="line-clamp-3 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                          {summaryText}
                        </p>

                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {project.tech_stack.slice(0, 4).map((tech) => (
                            <span
                              key={tech}
                              className="rounded-md border border-sky-500/15 bg-sky-500/10 px-2 py-0.5 text-[10px] font-semibold text-sky-700 dark:text-sky-300"
                            >
                              {tech}
                            </span>
                          ))}
                          {project.tech_stack.length > 4 ? (
                            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                              +{project.tech_stack.length - 4}
                            </span>
                          ) : null}
                        </div>

                        <div className="mt-4 flex items-center gap-3 border-t border-white/60 pt-3 dark:border-sky-400/10">
                          {project.github_url ? (
                            <a
                              href={project.github_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 transition hover:text-sky-600 dark:text-slate-400 dark:hover:text-sky-300"
                            >
                              <svg viewBox="0 0 24 24" className="size-3.5 fill-current" aria-hidden="true"><path d="M12 .5a12 12 0 0 0-3.79 23.39c.6.11.82-.26.82-.58v-2.03c-3.34.73-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.09-.75.08-.73.08-.73 1.2.08 1.84 1.24 1.84 1.24 1.08 1.83 2.82 1.3 3.5 1 .11-.78.42-1.31.76-1.61-2.67-.31-5.47-1.34-5.47-5.95 0-1.31.47-2.39 1.23-3.23-.12-.3-.53-1.52.12-3.17 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 6.02 0c2.29-1.55 3.29-1.23 3.29-1.23.66 1.65.24 2.87.12 3.17.77.84 1.23 1.92 1.23 3.23 0 4.62-2.81 5.64-5.49 5.94.43.37.82 1.1.82 2.22v3.29c0 .32.21.7.83.58A12 12 0 0 0 12 .5Z"/></svg>
                              GitHub
                            </a>
                          ) : null}
                          {project.demo_url ? (
                            <a
                              href={project.demo_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 transition hover:text-sky-600 dark:text-slate-400 dark:hover:text-sky-300"
                            >
                              <ExternalLinkIcon className="size-3.5" />
                              Live Demo
                            </a>
                          ) : null}
                          <button
                            type="button"
                            onClick={() => setActiveProject(project)}
                            className="ml-auto inline-flex items-center gap-1 text-[11px] font-bold text-sky-600 transition hover:text-sky-700 dark:text-sky-400"
                          >
                            {t("Detail", "Details")}
                            <ArrowUpRightIcon className="size-3.5" />
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>

      {activeProject ? <ProjectDetailModal project={activeProject} onClose={() => setActiveProject(null)} /> : null}
    </section>
  );
}

function ProjectDetailModal({ project, onClose }: { project: ProjectRow; onClose: () => void }) {
  const { locale, t } = useLanguage();
  const pick = (value: { id: string; en: string }) => (locale === "id" ? value.id || value.en : value.en || value.id);
  const title = asBilingualText(project.title);
  const summary = asBilingualText(project.summary);
  const metrics = asMetricsStrip(project.metrics_strip);
  const problem = asBilingualText(project.problem_data);
  const pipeline = asBilingualText(project.pipeline_logic);
  const impact = asBilingualText(project.impact_result);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={pick(title)}
      onClick={onClose}
    >
      <div
        className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-t-3xl border border-white/70 bg-white/95 shadow-2xl backdrop-blur-xl sm:rounded-3xl dark:border-sky-400/20 dark:bg-slate-900/95"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-start justify-between gap-3 border-b border-white/60 bg-white/85 px-5 py-4 backdrop-blur-xl dark:border-sky-400/10 dark:bg-slate-900/85">
          <div>
            <Badge className="bg-sky-500/10 text-sky-700 ring-1 ring-sky-500/20 dark:text-sky-300">
              {project.category}
            </Badge>
            <h3 className="mt-2 text-lg font-bold text-slate-900 sm:text-xl dark:text-white">{pick(title)}</h3>
          </div>
          <Button type="button" variant="ghost" size="icon-sm" onClick={onClose} aria-label={t("Tutup", "Close")}>
            <XIcon className="size-4" />
          </Button>
        </div>

        <div className="space-y-5 p-5">
          {project.thumbnail_url ? (
            <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-slate-100 dark:bg-slate-800">
              <Image src={project.thumbnail_url} alt="" fill className="object-cover" sizes="(max-width: 768px) 100vw, 768px" />
            </div>
          ) : null}

          <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">{pick(summary)}</p>

          <div className="grid gap-3 sm:grid-cols-3">
            {([["data_input", t("Data", "Data")], ["core_logic", t("Logika", "Logic")], ["impact", t("Dampak", "Impact")]] as const).map(([key, label]) => (
              <div key={key} className="rounded-xl border border-slate-200/80 bg-slate-50/80 p-3 dark:border-slate-800 dark:bg-slate-950/40">
                <p className="text-[10px] font-bold uppercase tracking-wide text-slate-500">{label}</p>
                <p className="mt-1 text-xs text-slate-700 dark:text-slate-300">{pick(metrics[key])}</p>
              </div>
            ))}
          </div>

          <div className="space-y-4">
            {[
              { title: t("Masalah & Data", "Problem & Data"), body: pick(problem) },
              { title: t("Alur / Pipeline", "Pipeline / Logic"), body: pick(pipeline) },
              { title: t("Dampak & Hasil", "Impact & Result"), body: pick(impact) },
            ].map((section) => (
              <div key={section.title}>
                <p className="text-xs font-bold text-slate-900 dark:text-slate-100">{section.title}</p>
                <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{section.body}</p>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {project.tech_stack.map((tech) => (
              <span
                key={tech}
                className="rounded-md bg-sky-500/10 px-2 py-0.5 text-[10px] font-semibold text-sky-700 ring-1 ring-sky-500/20 dark:text-sky-300"
              >
                {tech}
              </span>
            ))}
          </div>

          <div className="flex flex-wrap gap-3 border-t border-slate-200/70 pt-4 dark:border-slate-800">
            {project.github_url ? (
              <a href={project.github_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-sky-600 dark:text-slate-300 dark:hover:text-sky-300">
                <svg viewBox="0 0 24 24" className="size-4 fill-current" aria-hidden="true"><path d="M12 .5a12 12 0 0 0-3.79 23.39c.6.11.82-.26.82-.58v-2.03c-3.34.73-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.09-.75.08-.73.08-.73 1.2.08 1.84 1.24 1.84 1.24 1.08 1.83 2.82 1.3 3.5 1 .11-.78.42-1.31.76-1.61-2.67-.31-5.47-1.34-5.47-5.95 0-1.31.47-2.39 1.23-3.23-.12-.3-.53-1.52.12-3.17 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 6.02 0c2.29-1.55 3.29-1.23 3.29-1.23.66 1.65.24 2.87.12 3.17.77.84 1.23 1.92 1.23 3.23 0 4.62-2.81 5.64-5.49 5.94.43.37.82 1.1.82 2.22v3.29c0 .32.21.7.83.58A12 12 0 0 0 12 .5Z"/></svg>
                GitHub
              </a>
            ) : null}
            {project.demo_url ? (
              <a href={project.demo_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-sky-600 dark:text-slate-300 dark:hover:text-sky-300">
                <ExternalLinkIcon className="size-4" />
                {t("Demo Langsung", "Live Demo")}
              </a>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
