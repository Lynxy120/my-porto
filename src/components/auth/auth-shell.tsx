import type { ReactNode } from "react";
import { ShieldCheckIcon } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";

interface AuthShellProps {
  title: string;
  description: string;
  children: ReactNode;
}

export function AuthShell({ title, description, children }: AuthShellProps) {
  return (
    <main className="relative min-h-screen overflow-hidden bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-50">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute -top-32 -left-24 h-96 w-96 rounded-full bg-sky-400/30 blur-3xl dark:bg-sky-500/20" />
        <div className="absolute top-1/3 -right-32 h-[28rem] w-[28rem] rounded-full bg-indigo-400/25 blur-3xl dark:bg-indigo-500/20" />
        <div className="absolute -bottom-24 left-1/3 h-80 w-80 rounded-full bg-emerald-300/20 blur-3xl dark:bg-emerald-400/10" />
      </div>

      <div className="absolute top-5 right-5 z-20">
        <ThemeToggle />
      </div>

      <div className="relative z-10 flex min-h-screen items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <div className="mb-8 flex flex-col items-center text-center">
            <div className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-400 via-blue-500 to-indigo-500 text-white shadow-lg shadow-sky-500/30">
              <ShieldCheckIcon className="size-7" />
            </div>
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              {title}
            </h1>
            <p className="mt-2 max-w-sm text-sm text-slate-600 dark:text-slate-400">
              {description}
            </p>
          </div>

          <div className="rounded-3xl border border-white/70 bg-white/75 p-6 shadow-2xl shadow-sky-500/10 backdrop-blur-xl dark:border-sky-500/20 dark:bg-slate-900/65 sm:p-8">
            {children}
          </div>

          <p className="mt-6 text-center text-xs text-slate-500 dark:text-slate-500">
            Protected admin access · TOTP two-factor authentication
          </p>
        </div>
      </div>
    </main>
  );
}
