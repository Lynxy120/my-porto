"use client";

import { ArrowDownIcon, DownloadIcon, GraduationCapIcon, MailIcon, MapPinIcon, SparklesIcon, TargetIcon, TerminalIcon, ZapIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CopyEmailButton } from "@/components/public/copy-email-button";
import { useLanguage } from "@/components/public/language-provider";

interface HeroSectionProps {
  cvUrl: string | null;
}

const benchmarks = [
  { icon: ZapIcon, value: "<300ms", label: "API Latency", labelId: "Latensi API" },
  { icon: TargetIcon, value: "≥90%", label: "AI OCR Accuracy", labelId: "Akurasi AI OCR" },
  { icon: GraduationCapIcon, value: "3.82/4.00", label: "GPA", labelId: "IPK" },
];

export function HeroSection({ cvUrl }: HeroSectionProps) {
  const { t } = useLanguage();

  return (
    <section className="relative px-4 pb-16 pt-14 sm:px-6 sm:pb-24 sm:pt-20">
      <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[1.06fr_0.94fr] lg:gap-10">
        <div className="relative">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1.5 text-[11px] font-semibold text-emerald-700 shadow-sm backdrop-blur-md dark:border-emerald-400/25 dark:bg-emerald-400/10 dark:text-emerald-300">
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-70" />
              <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
            </span>
            {t(
              "Terbuka untuk Magang Software Engineering & AI",
              "Open for Software Engineering & AI Internship",
            )}
          </div>

          <h1 className="mt-6 text-4xl font-bold leading-[1.05] tracking-tight text-slate-900 sm:text-5xl lg:text-6xl dark:text-white">
            <span className="block">Arzhie Zhafran</span>
            <span className="mt-2 block bg-gradient-to-r from-sky-500 via-cyan-500 to-blue-600 bg-clip-text text-[0.62em] font-semibold leading-tight text-transparent sm:text-[0.55em] dark:from-sky-300 dark:via-cyan-300 dark:to-blue-400">
              Backend & Full-Stack Developer
            </span>
            <span className="mt-1 block text-[0.42em] font-medium tracking-normal text-slate-500 sm:text-[0.36em] dark:text-slate-400">
              AI Systems Builder
            </span>
          </h1>

          <p className="mt-6 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-400">
            {t(
              "Mahasiswa semester 5 Manajemen Informatika di Politeknik Negeri Padang (IPK 3.82/4.00) yang berfokus pada RESTful API skalabel, aplikasi lintas platform (Laravel 13, Python FastAPI, Kotlin, Flutter), serta integrasi AI multimodal Gemini dan payment gateway.",
              "5th-semester Informatics Management student at Politeknik Negeri Padang (GPA 3.82/4.00) specializing in scalable RESTful APIs, cross-platform apps (Laravel 13, Python FastAPI, Kotlin, Flutter), and multimodal Gemini AI + payment gateway integrations.",
            )}
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <MapPinIcon className="size-3.5 text-sky-500" />
              Padang, Indonesia
            </span>
            <span className="inline-flex items-center gap-1.5">
              <SparklesIcon className="size-3.5 text-sky-500" />
              {t("Fokus: Backend, AI & Otomasi", "Focus: Backend, AI & Automation")}
            </span>
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            {cvUrl ? (
              <Button
                nativeButton={false}
                render={<a href={cvUrl} target="_blank" rel="noopener noreferrer" download />}
                className="h-11 gap-2 rounded-xl bg-gradient-to-r from-sky-500 via-blue-600 to-indigo-600 px-5 text-white shadow-lg shadow-sky-500/30 transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-sky-500/35"
              >
                <DownloadIcon className="size-4" />
                {t("Unduh CV", "Download CV")}
              </Button>
            ) : (
              <Button disabled className="h-11 gap-2 rounded-xl px-5">
                <DownloadIcon className="size-4" />
                {t("CV belum tersedia", "CV not available")}
              </Button>
            )}
            <Button
              variant="outline"
              nativeButton={false}
              render={<a href="#projects" />}
              className="h-11 gap-2 rounded-xl border-slate-200/80 bg-white/70 px-5 text-slate-700 backdrop-blur-md hover:bg-white dark:border-sky-400/20 dark:bg-slate-900/60 dark:text-slate-200 dark:hover:bg-slate-900/80"
            >
              {t("Jelajahi Proyek", "Explore Projects")}
              <ArrowDownIcon className="size-4" />
            </Button>
            <CopyEmailButton variant="outline" />
          </div>

          <div className="mt-7 flex items-center gap-3">
            <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-400">
              {t("Terhubung", "Connect")}
            </span>
            <span className="h-px w-8 bg-slate-300 dark:bg-slate-700" />
            <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
              <a
                href="https://github.com/Lynxy120"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
                className="rounded-xl border border-white/70 bg-white/60 p-2.5 backdrop-blur-md transition hover:-translate-y-0.5 hover:text-sky-600 hover:shadow-md dark:border-sky-400/20 dark:bg-slate-900/60 dark:hover:text-sky-300"
              >
                <svg viewBox="0 0 24 24" className="size-4 fill-current" aria-hidden="true"><path d="M12 .5a12 12 0 0 0-3.79 23.39c.6.11.82-.26.82-.58v-2.03c-3.34.73-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.09-.75.08-.73.08-.73 1.2.08 1.84 1.24 1.84 1.24 1.08 1.83 2.82 1.3 3.5 1 .11-.78.42-1.31.76-1.61-2.67-.31-5.47-1.34-5.47-5.95 0-1.31.47-2.39 1.23-3.23-.12-.3-.53-1.52.12-3.17 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 6.02 0c2.29-1.55 3.29-1.23 3.29-1.23.66 1.65.24 2.87.12 3.17.77.84 1.23 1.92 1.23 3.23 0 4.62-2.81 5.64-5.49 5.94.43.37.82 1.1.82 2.22v3.29c0 .32.21.7.83.58A12 12 0 0 0 12 .5Z"/></svg>
              </a>
              <a
                href="https://www.linkedin.com/in/arzhie-zhafran"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="rounded-xl border border-white/70 bg-white/60 p-2.5 backdrop-blur-md transition hover:-translate-y-0.5 hover:text-sky-600 hover:shadow-md dark:border-sky-400/20 dark:bg-slate-900/60 dark:hover:text-sky-300"
              >
                <svg viewBox="0 0 24 24" className="size-4 fill-current" aria-hidden="true"><path d="M20.45 20.45h-3.55v-5.57c0-1.33-.02-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.36V9h3.41v1.56h.05c.47-.9 1.64-1.85 3.37-1.85 3.6 0 4.26 2.37 4.26 5.45v6.29ZM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12ZM7.12 20.45H3.56V9h3.56v11.45Z"/></svg>
              </a>
              <a
                href="mailto:arzhiez12@gmail.com"
                aria-label="Email"
                className="rounded-xl border border-white/70 bg-white/60 p-2.5 backdrop-blur-md transition hover:-translate-y-0.5 hover:text-sky-600 hover:shadow-md dark:border-sky-400/20 dark:bg-slate-900/60 dark:hover:text-sky-300"
              >
                <MailIcon className="size-4" />
              </a>
            </div>
          </div>
        </div>

        <div className="relative">
          <div aria-hidden className="absolute -inset-4 rounded-[2rem] bg-gradient-to-br from-sky-400/20 via-cyan-300/10 to-indigo-500/20 blur-2xl" />
          <div className="relative overflow-hidden rounded-[1.75rem] border border-white/70 bg-white/70 shadow-[0_30px_80px_-40px_rgba(2,132,199,0.55)] backdrop-blur-2xl dark:border-sky-400/15 dark:bg-slate-900/60">
            <div className="flex items-center justify-between border-b border-white/60 bg-gradient-to-r from-sky-500/10 to-indigo-500/10 px-4 py-3 dark:border-sky-400/10">
              <div className="flex items-center gap-2">
                <span className="size-2.5 rounded-full bg-rose-400" />
                <span className="size-2.5 rounded-full bg-amber-400" />
                <span className="size-2.5 rounded-full bg-emerald-400" />
              </div>
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-medium uppercase tracking-wider text-slate-400 dark:text-slate-500">
                <TerminalIcon className="size-3" />
                arzhie.profile.json
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-emerald-600 dark:text-emerald-400">
                <span className="size-1.5 rounded-full bg-emerald-500" />
                Online
              </span>
            </div>

            <div className="p-5 sm:p-6">
              <pre className="overflow-x-auto font-mono text-[11px] leading-relaxed text-slate-600 sm:text-xs dark:text-slate-300">
                <code>
                  <span className="text-slate-400 dark:text-slate-500">{"{"}</span>
                  {"\n  "}
                  <span className="text-sky-600 dark:text-sky-300">&quot;role&quot;</span>
                  <span className="text-slate-400">: </span>
                  <span className="text-cyan-600 dark:text-cyan-300">&quot;Backend &amp; Full-Stack Developer&quot;</span>
                  <span className="text-slate-400">,</span>
                  {"\n  "}
                  <span className="text-sky-600 dark:text-sky-300">&quot;focus&quot;</span>
                  <span className="text-slate-400">: [</span>
                  {"\n    "}
                  <span className="text-cyan-600 dark:text-cyan-300">&quot;Backend Architecture&quot;</span>
                  <span className="text-slate-400">,</span>
                  {"\n    "}
                  <span className="text-cyan-600 dark:text-cyan-300">&quot;Multimodal AI&quot;</span>
                  <span className="text-slate-400">,</span>
                  {"\n    "}
                  <span className="text-cyan-600 dark:text-cyan-300">&quot;Payment Automation&quot;</span>
                  {"\n  "}
                  <span className="text-slate-400">],</span>
                  {"\n  "}
                  <span className="text-sky-600 dark:text-sky-300">&quot;location&quot;</span>
                  <span className="text-slate-400">: </span>
                  <span className="text-cyan-600 dark:text-cyan-300">&quot;Padang, Indonesia&quot;</span>
                  <span className="text-slate-400">,</span>
                  {"\n  "}
                  <span className="text-sky-600 dark:text-sky-300">&quot;status&quot;</span>
                  <span className="text-slate-400">: </span>
                  <span className="text-emerald-600 dark:text-emerald-300">&quot;open_to_internship&quot;</span>
                  {"\n"}
                  <span className="text-slate-400 dark:text-slate-500">{"}"}</span>
                </code>
              </pre>

              <div className="mt-5 grid gap-2.5 sm:grid-cols-3">
                {benchmarks.map((item) => (
                  <div
                    key={item.value}
                    className="rounded-xl border border-white/70 bg-gradient-to-br from-white/90 to-sky-50/80 p-3 dark:border-sky-400/10 dark:from-slate-800/80 dark:to-slate-900/80"
                  >
                    <item.icon className="size-4 text-sky-500 dark:text-sky-400" />
                    <p className="mt-2 font-mono text-sm font-bold tracking-tight text-slate-900 dark:text-white">
                      {item.value}
                    </p>
                    <p className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                      {t(item.labelId, item.label)}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
