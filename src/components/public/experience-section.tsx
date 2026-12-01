"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { BriefcaseIcon, CalendarIcon, SparklesIcon, UsersIcon } from "lucide-react";
import { useLanguage } from "@/components/public/language-provider";
import { asBilingualList, asBilingualText } from "@/lib/cms-mappers";
import type { ExperienceRow } from "@/types/database";

type GroupKey = "all" | "work" | "leadership";

function isLeadershipExperience(experience: ExperienceRow): boolean {
  if (experience.type === "Organization") return true;
  const haystack = [
    experience.organization,
    ...experience.tags,
    JSON.stringify(experience.role_title ?? ""),
  ]
    .join(" ")
    .toLowerCase();
  return /bunkasai|scef|ams|mengabdi|organisasi|organization|leadership|himpunan|community|komunitas/.test(haystack);
}

export function ExperienceSection({ experiences }: { experiences: ExperienceRow[] }) {
  const { locale, t } = useLanguage();
  const [group, setGroup] = useState<GroupKey>("all");

  const categorized = useMemo(() => {
    const work: ExperienceRow[] = [];
    const leadership: ExperienceRow[] = [];
    experiences.forEach((experience) => {
      if (isLeadershipExperience(experience)) leadership.push(experience);
      else work.push(experience);
    });
    return { work, leadership };
  }, [experiences]);

  const visible = useMemo(() => {
    if (group === "work") return categorized.work;
    if (group === "leadership") return categorized.leadership;
    return experiences;
  }, [categorized, experiences, group]);

  const tabs: { key: GroupKey; label: string; count: number; icon: typeof BriefcaseIcon }[] = [
    { key: "all", label: t("Semua", "All"), count: experiences.length, icon: SparklesIcon },
    { key: "work", label: t("Engineering & Kerja", "Engineering & Work"), count: categorized.work.length, icon: BriefcaseIcon },
    { key: "leadership", label: t("Organisasi & Kepemimpinan", "Organisational & Leadership"), count: categorized.leadership.length, icon: UsersIcon },
  ];

  return (
    <section id="experience" className="scroll-mt-24 px-4 py-16 sm:px-6 sm:py-20">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-sky-600 dark:text-sky-400">
              {t("Pengalaman", "Experience")}
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              {t("Perjalanan profesional & kepemimpinan", "Professional & leadership journey")}
            </h2>
          </div>
          <p className="max-w-md text-sm text-slate-500 dark:text-slate-400">
            {t(
              "Rekam jejak membangun produk, kompetisi, dan organisasi yang membentuk cara saya bekerja.",
              "A track record of building products, competitions, and organisations that shaped how I work.",
            )}
          </p>
        </div>

        {experiences.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white/50 p-10 text-center text-sm text-slate-500 backdrop-blur-md dark:border-slate-700 dark:bg-slate-900/40 dark:text-slate-400">
            {t("Belum ada pengalaman.", "No experiences yet.")}
          </div>
        ) : (
          <>
            <div className="mt-7 flex flex-wrap gap-2">
              {tabs.map((tab) => {
                const active = group === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setGroup(tab.key)}
                    aria-pressed={active}
                    className={
                      active
                        ? "inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-sky-500 to-blue-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-md shadow-sky-500/25"
                        : "inline-flex items-center gap-1.5 rounded-full border border-white/70 bg-white/60 px-3.5 py-1.5 text-xs font-semibold text-slate-600 backdrop-blur-md transition hover:border-sky-400/40 hover:text-sky-600 dark:border-sky-400/15 dark:bg-slate-900/55 dark:text-slate-300 dark:hover:text-sky-300"
                    }
                  >
                    <tab.icon className="size-3.5" />
                    {tab.label}
                    <span className={active ? "rounded-full bg-white/20 px-1.5 text-[10px]" : "rounded-full bg-slate-500/10 px-1.5 text-[10px]"}>
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>

            {visible.length === 0 ? (
              <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white/50 p-10 text-center text-sm text-slate-500 backdrop-blur-md dark:border-slate-700 dark:bg-slate-900/40 dark:text-slate-400">
                {t("Belum ada pengalaman di kategori ini.", "No experiences in this category yet.")}
              </div>
            ) : (
              <div className="relative mt-8 space-y-5 pl-6 before:absolute before:bottom-2 before:left-[7px] before:top-2 before:w-px before:bg-gradient-to-b before:from-sky-500/60 before:via-indigo-500/30 before:to-transparent">
                {visible.map((experience, index) => {
                  const role = asBilingualText(experience.role_title);
                  const highlights = asBilingualList(experience.highlights);
                  const localizedHighlights = locale === "id"
                    ? (highlights.id.length ? highlights.id : highlights.en)
                    : (highlights.en.length ? highlights.en : highlights.id);
                  const leadership = isLeadershipExperience(experience);

                  return (
                    <article
                      key={experience.id}
                      className="relative overflow-hidden rounded-2xl border border-white/70 bg-white/65 p-5 shadow-[0_20px_60px_-45px_rgba(2,132,199,0.55)] backdrop-blur-xl transition hover:-translate-y-0.5 hover:shadow-[0_26px_60px_-40px_rgba(2,132,199,0.5)] dark:border-sky-400/15 dark:bg-slate-900/55"
                    >
                      <span className="absolute -left-[26px] top-7 grid size-3.5 place-items-center rounded-full bg-white ring-4 ring-sky-500/15 dark:bg-slate-900">
                        <span className={`size-1.5 rounded-full ${leadership ? "bg-indigo-500" : "bg-sky-500"}`} />
                      </span>

                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div className="flex gap-3">
                          {experience.image_url ? (
                            <div className="relative size-12 shrink-0 overflow-hidden rounded-xl bg-slate-100 dark:bg-slate-800">
                              <Image src={experience.image_url} alt="" fill className="object-cover" sizes="48px" />
                            </div>
                          ) : (
                            <span className={`grid size-12 shrink-0 place-items-center rounded-xl ${leadership ? "bg-indigo-500/10 text-indigo-600 dark:text-indigo-300" : "bg-sky-500/10 text-sky-600 dark:text-sky-300"}`}>
                              {leadership ? <UsersIcon className="size-5" /> : <BriefcaseIcon className="size-5" />}
                            </span>
                          )}
                          <div className="min-w-0">
                            <h3 className="font-semibold leading-snug text-slate-900 dark:text-white">
                              {locale === "id" ? role.id || role.en : role.en || role.id}
                            </h3>
                            <p className="mt-0.5 text-sm font-medium text-sky-700 dark:text-sky-300">
                              {experience.organization}
                            </p>
                            <p className="mt-1 inline-flex items-center gap-1 rounded-full bg-slate-500/10 px-2 py-0.5 text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                              <CalendarIcon className="size-3" />
                              {experience.period}
                            </p>
                          </div>
                        </div>
                        <span
                          className={`w-fit shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${
                            leadership
                              ? "bg-indigo-500/10 text-indigo-700 ring-1 ring-indigo-500/20 dark:text-indigo-300"
                              : "bg-emerald-500/10 text-emerald-700 ring-1 ring-emerald-500/20 dark:text-emerald-300"
                          }`}
                        >
                          {experience.type}
                        </span>
                      </div>

                      {localizedHighlights.length > 0 ? (
                        <ul className="mt-3 space-y-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                          {localizedHighlights.slice(0, 4).map((item, itemIndex) => (
                            <li key={itemIndex} className="flex gap-2">
                              <span className="mt-1.5 size-1 shrink-0 rounded-full bg-sky-500/70" />
                              {item}
                            </li>
                          ))}
                        </ul>
                      ) : null}

                      {experience.tags.length > 0 ? (
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {experience.tags.map((tag) => (
                            <span
                              key={tag}
                              className="rounded-md border border-slate-200/70 bg-slate-50/90 px-2 py-0.5 text-[10px] font-medium text-slate-600 dark:border-sky-400/10 dark:bg-slate-950/40 dark:text-slate-300"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      ) : null}

                      <span className="pointer-events-none absolute right-4 top-4 font-mono text-[10px] text-slate-300 dark:text-slate-700">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                    </article>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
