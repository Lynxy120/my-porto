"use client";

import {
  BrainCircuitIcon,
  Building2Icon,
  CalendarIcon,
  CheckCircle2Icon,
  CpuIcon,
  DatabaseIcon,
  GraduationCapIcon,
  LayersIcon,
  ServerIcon,
  SmartphoneIcon,
  SparklesIcon,
  StarIcon,
  TrophyIcon,
  UsersIcon,
} from "lucide-react";
import { useLanguage } from "@/components/public/language-provider";
import type { GitHubStats } from "@/services/github-stats.service";

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function formatUpdated(value: string): string {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value.slice(0, 7);
  return `${months[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
}

const techGroups = [
  {
    icon: ServerIcon,
    title: { id: "Backend & API", en: "Backend & APIs" },
    items: ["Laravel 13", "Python FastAPI", "Node.js", "RESTful MVC"],
  },
  {
    icon: SmartphoneIcon,
    title: { id: "Mobile & Frontend", en: "Mobile & Frontend" },
    items: ["Kotlin", "Flutter", "React / Next.js", "Tailwind CSS"],
  },
  {
    icon: BrainCircuitIcon,
    title: { id: "AI, Database & Infra", en: "AI, Database & Infra" },
    items: [
      "Google Gemini API",
      "Midtrans QRIS",
      "PostgreSQL / Supabase",
      "MySQL / MariaDB",
      "Docker Compose",
      "Cloudflare Tunnels",
      "Linux",
    ],
  },
];

export function AboutSection({ githubStats }: { githubStats: GitHubStats }) {
  const { t } = useLanguage();
  const hasLanguages = githubStats.languages.length > 0;

  return (
    <section id="about" className="scroll-mt-24 px-4 py-16 sm:px-6 sm:py-20">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-sky-600 dark:text-sky-400">
              {t("Tentang", "About")}
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              {t("Profil, pendidikan & data langsung", "Profile, education & live data")}
            </h2>
          </div>
          <p className="max-w-md text-sm text-slate-500 dark:text-slate-400">
            {t(
              "Kombinasi rekam jejak akademik, pengalaman membangun sistem, dan aktivitas open-source yang terverifikasi.",
              "A blend of academic track record, hands-on system building, and verified open-source activity.",
            )}
          </p>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <article className="relative overflow-hidden rounded-2xl border border-white/70 bg-white/65 p-5 shadow-[0_20px_60px_-45px_rgba(2,132,199,0.6)] backdrop-blur-xl lg:col-span-2 dark:border-sky-400/15 dark:bg-slate-900/55">
            <div aria-hidden className="absolute -right-16 -top-16 size-48 rounded-full bg-sky-400/15 blur-3xl" />
            <div className="relative flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-xl bg-gradient-to-br from-sky-500 to-blue-600 text-white shadow-lg shadow-sky-500/25">
                <GraduationCapIcon className="size-5" />
              </span>
              <div>
                <h3 className="font-semibold text-slate-900 dark:text-white">
                  {t("Profil Engineering & Pendidikan", "Engineering Profile & Education")}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {t("Perjalanan akademik & prestasi", "Academic journey & achievements")}
                </p>
              </div>
            </div>

            <div className="relative mt-4 flex items-start gap-3 rounded-xl border border-amber-500/20 bg-gradient-to-r from-amber-500/10 via-orange-500/5 to-transparent p-3.5">
              <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-400">
                <TrophyIcon className="size-4" />
              </span>
              <div>
                <p className="text-xs font-bold text-amber-700 dark:text-amber-300">
                  {t(
                    "Juara 1 Nasional — Aksi Nyata Bela Negara oleh Kemenhan RI",
                    "1st Place Nationally — Aksi Nyata Bela Negara by Kemenhan RI",
                  )}
                </p>
                <p className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-400">
                  {t("Bersama AMS Mengabdi", "with AMS Mengabdi")}
                </p>
              </div>
            </div>

            <div className="relative mt-4 space-y-3">
              <div className="flex items-start gap-3 rounded-xl border border-white/60 bg-white/60 p-3.5 dark:border-sky-400/10 dark:bg-slate-950/35">
                <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-lg bg-sky-500/10 text-sky-600 dark:text-sky-300">
                  <Building2Icon className="size-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      Politeknik Negeri Padang
                    </p>
                    <span className="inline-flex items-center gap-1 rounded-full bg-sky-500/10 px-2 py-0.5 text-[10px] font-semibold text-sky-700 dark:text-sky-300">
                      <CalendarIcon className="size-3" />
                      2024–2027
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                    D3 {t("Manajemen Informatika", "Informatics Management")}
                  </p>
                </div>
                <span className="shrink-0 rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                  GPA 3.82/4.00
                </span>
              </div>

              <div className="flex items-start gap-3 rounded-xl border border-white/60 bg-white/60 p-3.5 dark:border-sky-400/10 dark:bg-slate-950/35">
                <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-300">
                  <Building2Icon className="size-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">SMAN 1 Kubung</p>
                  <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                    {t("Jurusan IPA (Science)", "Science / IPA")}
                  </p>
                </div>
                <span className="shrink-0 rounded-lg border border-slate-400/20 bg-slate-500/10 px-2.5 py-1 text-[11px] font-bold text-slate-700 dark:text-slate-300">
                  92.55/100
                </span>
              </div>
            </div>
          </article>

          <article className="relative flex flex-col overflow-hidden rounded-2xl border border-white/70 bg-white/65 p-5 shadow-[0_20px_60px_-45px_rgba(2,132,199,0.6)] backdrop-blur-xl lg:row-span-2 dark:border-sky-400/15 dark:bg-slate-900/55">
            <div aria-hidden className="absolute -left-16 bottom-10 size-48 rounded-full bg-cyan-400/15 blur-3xl" />
            <div className="relative flex items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-xl bg-slate-900 text-white shadow-lg dark:bg-white dark:text-slate-900">
                  <svg viewBox="0 0 24 24" className="size-5 fill-current" aria-hidden="true"><path d="M12 .5a12 12 0 0 0-3.79 23.39c.6.11.82-.26.82-.58v-2.03c-3.34.73-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.09-.75.08-.73.08-.73 1.2.08 1.84 1.24 1.84 1.24 1.08 1.83 2.82 1.3 3.5 1 .11-.78.42-1.31.76-1.61-2.67-.31-5.47-1.34-5.47-5.95 0-1.31.47-2.39 1.23-3.23-.12-.3-.53-1.52.12-3.17 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 6.02 0c2.29-1.55 3.29-1.23 3.29-1.23.66 1.65.24 2.87.12 3.17.77.84 1.23 1.92 1.23 3.23 0 4.62-2.81 5.64-5.49 5.94.43.37.82 1.1.82 2.22v3.29c0 .32.21.7.83.58A12 12 0 0 0 12 .5Z"/></svg>
                </span>
                <div>
                  <h3 className="font-semibold text-slate-900 dark:text-white">
                    {t("Statistik GitHub Langsung", "Live GitHub Statistics")}
                  </h3>
                  <a
                    href={githubStats.profileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-medium text-sky-600 hover:text-sky-700 dark:text-sky-400"
                  >
                    @{githubStats.username}
                  </a>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-1 text-[9px] font-bold uppercase tracking-wide text-emerald-600 dark:text-emerald-400">
                <span className={`size-1.5 rounded-full ${githubStats.available ? "animate-pulse bg-emerald-500" : "bg-amber-500"}`} />
                {githubStats.available ? t("Live", "Live") : t("Cache", "Cache")}
              </span>
            </div>

            <div className="relative mt-4 grid grid-cols-2 gap-2.5">
              <StatBox icon={LayersIcon} value={githubStats.publicRepos} label={t("Repo Publik", "Public Repos")} />
              <StatBox icon={StarIcon} value={githubStats.totalStars} label={t("Total Bintang", "Total Stars")} />
              <StatBox icon={UsersIcon} value={githubStats.followers} label={t("Pengikut", "Followers")} />
              <StatBox icon={CpuIcon} value={githubStats.activeYears > 0 ? `${githubStats.activeYears}+` : "—"} label={t("Tahun Aktif", "Active Years")} />
            </div>

            <div className="relative mt-5">
              <div className="flex items-center justify-between">
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                  {t("Bahasa Teratas", "Top Languages")}
                </p>
                <span className="text-[10px] text-slate-400">{t("berdasarkan ukuran repo", "by repo size")}</span>
              </div>
              {hasLanguages ? (
                <>
                  <div className="mt-2.5 flex h-2.5 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-slate-800">
                    {githubStats.languages.map((language) => (
                      <span
                        key={language.name}
                        title={`${language.name} ${language.percentage}%`}
                        style={{ width: `${Math.max(language.percentage, 2)}%`, backgroundColor: language.color }}
                        className="h-full first:rounded-l-full last:rounded-r-full"
                      />
                    ))}
                  </div>
                  <div className="mt-2.5 flex flex-wrap gap-x-3 gap-y-1.5">
                    {githubStats.languages.map((language) => (
                      <span key={language.name} className="inline-flex items-center gap-1.5 text-[10px] font-medium text-slate-600 dark:text-slate-400">
                        <span className="size-2 rounded-full" style={{ backgroundColor: language.color }} />
                        {language.name}
                        <span className="text-slate-400 dark:text-slate-500">{language.percentage}%</span>
                      </span>
                    ))}
                  </div>
                </>
              ) : (
                <p className="mt-2 rounded-lg border border-dashed border-slate-300 px-3 py-4 text-center text-[11px] text-slate-500 dark:border-slate-700 dark:text-slate-400">
                  {t("Data bahasa belum tersedia.", "Language data is not available yet.")}
                </p>
              )}
            </div>

            <div className="relative mt-5 flex flex-1 flex-col">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                {t("Repo Terbaru", "Recently Updated")}
              </p>
              <div className="mt-2 space-y-1.5">
                {githubStats.recentRepos.length > 0 ? (
                  githubStats.recentRepos.map((repo) => (
                    <a
                      key={repo.name}
                      href={repo.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex items-center justify-between gap-2 rounded-lg border border-transparent px-1.5 py-1.5 transition-colors hover:border-sky-500/15 hover:bg-sky-500/5"
                    >
                      <span className="min-w-0">
                        <span className="block truncate text-xs font-semibold text-slate-700 group-hover:text-sky-600 dark:text-slate-200 dark:group-hover:text-sky-300">
                          {repo.name}
                        </span>
                        <span className="text-[10px] text-slate-400">{formatUpdated(repo.updatedAt)}</span>
                      </span>
                      <span className="flex shrink-0 items-center gap-2 text-[10px] text-slate-400">
                        {repo.language ? <span>{repo.language}</span> : null}
                        <span className="inline-flex items-center gap-0.5">
                          <StarIcon className="size-3" />
                          {repo.stars}
                        </span>
                      </span>
                    </a>
                  ))
                ) : (
                  <p className="rounded-lg border border-dashed border-slate-300 px-3 py-4 text-center text-[11px] text-slate-500 dark:border-slate-700 dark:text-slate-400">
                    {t("Statistik GitHub sementara tidak tersedia.", "GitHub statistics are temporarily unavailable.")}
                  </p>
                )}
              </div>
            </div>
          </article>

          <article className="relative overflow-hidden rounded-2xl border border-white/70 bg-white/65 p-5 shadow-[0_20px_60px_-45px_rgba(2,132,199,0.6)] backdrop-blur-xl dark:border-sky-400/15 dark:bg-slate-900/55">
            <div className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-500/25">
                <DatabaseIcon className="size-5" />
              </span>
              <div>
                <h3 className="font-semibold text-slate-900 dark:text-white">
                  {t("Tech Stack Terkategorisasi", "Categorized Tech Stack")}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {t("Alat yang saya gunakan setiap hari", "Tools I use every day")}
                </p>
              </div>
            </div>

            <div className="mt-4 space-y-3">
              {techGroups.map((group) => (
                <div key={group.title.en}>
                  <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                    <group.icon className="size-3.5 text-sky-500" />
                    {t(group.title.id, group.title.en)}
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {group.items.map((item) => (
                      <span
                        key={item}
                        className="rounded-lg border border-slate-200/70 bg-slate-50/90 px-2 py-1 text-[10px] font-medium text-slate-600 dark:border-sky-400/10 dark:bg-slate-950/40 dark:text-slate-300"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </article>

          <article className="relative overflow-hidden rounded-2xl border border-emerald-400/25 bg-gradient-to-br from-emerald-500/10 via-white/70 to-sky-500/10 p-5 shadow-[0_20px_60px_-45px_rgba(16,185,129,0.6)] backdrop-blur-xl dark:border-emerald-400/20 dark:from-emerald-500/10 dark:via-slate-900/60 dark:to-sky-500/10">
            <div className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-500/25">
                <SparklesIcon className="size-5" />
              </span>
              <div>
                <h3 className="font-semibold text-slate-900 dark:text-white">
                  {t("Fokus Utama & Ketersediaan", "Core Focus & Availability")}
                </h3>
                <p className="text-xs text-emerald-700 dark:text-emerald-300">
                  {t("Siap berkontribusi", "Ready to contribute")}
                </p>
              </div>
            </div>

            <div className="mt-4 rounded-xl border border-emerald-500/20 bg-white/60 p-3.5 dark:bg-slate-950/30">
              <p className="font-mono text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                4+ <span className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">{t("bulan", "months")}</span>
              </p>
              <p className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-400">
                {t(
                  "Magang Semester 6, mulai Februari 2027",
                  "Semester 6 internship, starting February 2027",
                )}
              </p>
            </div>

            <ul className="mt-3 space-y-1.5">
              {[
                { id: "Arsitektur backend & API skalabel", en: "Scalable backend & API architecture" },
                { id: "Integrasi AI multimodal & otomasi pembayaran", en: "Multimodal AI & payment automation" },
                { id: "Pengembangan lintas platform & database", en: "Cross-platform apps & databases" },
              ].map((item) => (
                <li key={item.en} className="flex items-start gap-1.5 text-[11px] text-slate-600 dark:text-slate-400">
                  <CheckCircle2Icon className="mt-0.5 size-3.5 shrink-0 text-emerald-500" />
                  {t(item.id, item.en)}
                </li>
              ))}
            </ul>
          </article>
        </div>
      </div>
    </section>
  );
}

function StatBox({
  icon: Icon,
  value,
  label,
}: {
  icon: typeof LayersIcon;
  value: number | string;
  label: string;
}) {
  return (
    <div className="rounded-xl border border-white/60 bg-white/60 p-3 dark:border-sky-400/10 dark:bg-slate-950/35">
      <Icon className="size-3.5 text-sky-500 dark:text-sky-400" />
      <p className="mt-1.5 font-mono text-lg font-bold leading-none text-slate-900 dark:text-white">{value}</p>
      <p className="mt-1 text-[10px] font-medium text-slate-500 dark:text-slate-400">{label}</p>
    </div>
  );
}
