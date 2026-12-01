"use client";

import { ArrowUpRightIcon } from "lucide-react";
import { CopyEmailButton } from "@/components/public/copy-email-button";
import { useLanguage } from "@/components/public/language-provider";

export function Footer() {
  const { t } = useLanguage();
  const year = new Date().getFullYear();

  return (
    <footer className="px-4 pb-8 pt-4 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <div className="relative overflow-hidden rounded-3xl border border-white/70 bg-gradient-to-br from-sky-500/15 via-white/70 to-indigo-500/15 p-6 shadow-[0_30px_90px_-50px_rgba(2,132,199,0.7)] backdrop-blur-2xl sm:p-10 dark:border-sky-400/15 dark:from-sky-500/10 dark:via-slate-900/70 dark:to-indigo-500/10">
          <div aria-hidden className="absolute -right-20 -top-20 size-64 rounded-full bg-sky-400/25 blur-3xl dark:bg-sky-500/15" />
          <div aria-hidden className="absolute -bottom-24 -left-16 size-64 rounded-full bg-indigo-400/20 blur-3xl dark:bg-indigo-500/15" />

          <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-emerald-700 dark:text-emerald-300">
                <span className="size-1.5 animate-pulse rounded-full bg-emerald-500" />
                {t("Terbuka untuk kolaborasi", "Open for collaboration")}
              </p>
              <h2 className="mt-3 max-w-xl text-2xl font-bold leading-tight tracking-tight text-slate-900 sm:text-3xl dark:text-white">
                {t(
                  "Mari membangun solusi software & AI yang skalabel bersama.",
                  "Let's build scalable software & AI solutions together.",
                )}
              </h2>
              <p className="mt-2 max-w-lg text-sm text-slate-600 dark:text-slate-400">
                {t(
                  "Saya siap membantu tim Anda merancang API, mengintegrasikan AI, dan mengirim produk yang andal.",
                  "I'm ready to help your team design APIs, integrate AI, and ship reliable products.",
                )}
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
              <CopyEmailButton variant="solid" className="py-3 font-bold" />
              <div className="flex gap-2">
                <a
                  href="https://github.com/Lynxy120"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-white/70 bg-white/60 px-4 py-2.5 text-xs font-semibold text-slate-700 backdrop-blur-md transition hover:-translate-y-0.5 hover:text-sky-600 dark:border-sky-400/20 dark:bg-slate-900/60 dark:text-slate-200 dark:hover:text-sky-300"
                >
                  GitHub
                  <ArrowUpRightIcon className="size-3.5" />
                </a>
                <a
                  href="https://www.linkedin.com/in/arzhie-zhafran"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-white/70 bg-white/60 px-4 py-2.5 text-xs font-semibold text-slate-700 backdrop-blur-md transition hover:-translate-y-0.5 hover:text-sky-600 dark:border-sky-400/20 dark:bg-slate-900/60 dark:text-slate-200 dark:hover:text-sky-300"
                >
                  LinkedIn
                  <ArrowUpRightIcon className="size-3.5" />
                </a>
              </div>
            </div>
          </div>

          <div className="relative mt-8 flex flex-col gap-2 border-t border-white/60 pt-5 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between dark:border-sky-400/10 dark:text-slate-400">
            <p className="font-medium">
              © {year} Arzhie Zhafran.{" "}
              <span className="text-slate-400 dark:text-slate-500">
                {t("Seluruh hak cipta dilindungi.", "All rights reserved.")}
              </span>
            </p>
            <p>{t("Dibangun dengan Next.js, Supabase, dan perhatian pada detail.", "Built with Next.js, Supabase, and attention to detail.")}</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
