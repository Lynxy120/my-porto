"use client";

import { useState } from "react";
import Link from "next/link";
import { MenuIcon, XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { useLanguage } from "@/components/public/language-provider";
import type { Locale } from "@/types/common";

const links = [
  { href: "#about", id: "Tentang", en: "About" },
  { href: "#projects", id: "Proyek", en: "Projects" },
  { href: "#experience", id: "Pengalaman", en: "Experience" },
  { href: "#certificates", id: "Sertifikat", en: "Certificates" },
];

const locales: Locale[] = ["id", "en"];

export function PublicNav() {
  const { locale, setLocale, t } = useLanguage();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-4 z-50 px-3 sm:px-6">
      <div className="mx-auto max-w-6xl rounded-2xl border border-white/70 bg-white/65 shadow-[0_18px_60px_-30px_rgba(2,132,199,0.55)] backdrop-blur-md dark:border-sky-400/15 dark:bg-slate-950/60 dark:shadow-[0_18px_60px_-30px_rgba(14,165,233,0.35)]">
        <div className="flex h-14 items-center justify-between gap-3 px-3 sm:h-16 sm:px-5">
          <Link href="/" className="group flex items-center gap-2.5">
            <span className="relative grid size-8 place-items-center rounded-xl bg-gradient-to-br from-sky-400 via-blue-500 to-indigo-500 text-white shadow-lg shadow-sky-500/30">
              <span className="font-mono text-sm font-bold">A</span>
              <span className="absolute -top-0.5 -right-0.5 size-2.5 rounded-full border-2 border-white bg-emerald-400 dark:border-slate-950" />
            </span>
            <span className="flex flex-col leading-none">
              <span className="bg-gradient-to-r from-sky-500 via-blue-500 to-indigo-500 bg-clip-text text-sm font-bold tracking-tight text-transparent dark:from-sky-300 dark:via-blue-300 dark:to-indigo-300">
                Arzhie.dev
              </span>
              <span className="mt-1 inline-flex items-center gap-1 text-[9px] font-semibold uppercase tracking-[0.18em] text-emerald-600 dark:text-emerald-400">
                <span className="size-1.5 animate-pulse rounded-full bg-emerald-500" />
                {t("Tersedia", "Available")}
              </span>
            </span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            {links.map((l) => (
              <a
                key={l.href}
                href={l.href}
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-sky-500/10 hover:text-sky-700 dark:text-slate-300 dark:hover:bg-sky-400/10 dark:hover:text-sky-200"
              >
                {t(l.id, l.en)}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <div
              role="group"
              aria-label={t("Pilih bahasa", "Select language")}
              className="flex items-center rounded-full border border-white/70 bg-white/70 p-0.5 backdrop-blur-md dark:border-sky-400/20 dark:bg-slate-900/70"
            >
              {locales.map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setLocale(value)}
                  aria-pressed={locale === value}
                  className={
                    locale === value
                      ? "rounded-full bg-gradient-to-r from-sky-500 to-blue-600 px-2.5 py-1 text-[10px] font-bold text-white shadow-sm"
                      : "rounded-full px-2.5 py-1 text-[10px] font-bold text-slate-500 transition-colors hover:text-sky-600 dark:text-slate-400 dark:hover:text-sky-300"
                  }
                >
                  {value.toUpperCase()}
                </button>
              ))}
            </div>
            <ThemeToggle />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="rounded-full border border-white/70 bg-white/60 backdrop-blur-md md:hidden dark:border-sky-400/20 dark:bg-slate-900/60"
              onClick={() => setOpen((v) => !v)}
              aria-label={t("Menu", "Menu")}
              aria-expanded={open}
            >
              {open ? <XIcon className="size-5" /> : <MenuIcon className="size-5" />}
            </Button>
          </div>
        </div>

        {open ? (
          <nav className="border-t border-white/60 px-3 pb-3 pt-2 dark:border-sky-400/10 md:hidden">
            <div className="flex flex-col gap-1">
              {links.map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-sky-500/10 hover:text-sky-700 dark:text-slate-200 dark:hover:bg-sky-400/10 dark:hover:text-sky-200"
                >
                  {t(l.id, l.en)}
                </a>
              ))}
            </div>
          </nav>
        ) : null}
      </div>
    </header>
  );
}
