"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangleIcon, RotateCcwIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-16">
      <div
        aria-hidden
        className="absolute -top-32 left-1/2 size-[32rem] -translate-x-1/2 rounded-full bg-rose-400/20 blur-3xl dark:bg-rose-500/10"
      />

      <div className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-white/70 bg-white/70 p-8 text-center shadow-[0_30px_90px_-50px_rgba(2,132,199,0.7)] backdrop-blur-2xl sm:p-12 dark:border-sky-400/15 dark:bg-slate-900/70">
        <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-rose-500/10 text-rose-500 ring-1 ring-rose-500/20">
          <AlertTriangleIcon className="size-7" />
        </span>

        <h1 className="mt-6 text-xl font-bold tracking-tight text-slate-900 dark:text-white">
          Something went wrong
        </h1>
        <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          The page could not be loaded. This is usually temporary — try again, or head back to the
          home page.
        </p>
        {error.digest ? (
          <p className="mt-3 font-mono text-[10px] uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Error ID: {error.digest}
          </p>
        ) : null}

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Button
            type="button"
            onClick={reset}
            className="h-10 gap-2 rounded-xl bg-gradient-to-r from-sky-500 via-blue-600 to-indigo-600 px-5 text-white shadow-lg shadow-sky-500/30 transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-sky-500/35"
          >
            <RotateCcwIcon className="size-4" />
            Try again
          </Button>
          <Button
            variant="outline"
            nativeButton={false}
            render={<Link href="/" />}
            className="h-10 gap-2 rounded-xl border-slate-200/80 bg-white/70 px-5 text-slate-700 backdrop-blur-md hover:bg-white dark:border-sky-400/20 dark:bg-slate-900/60 dark:text-slate-200 dark:hover:bg-slate-900/80"
          >
            Back to home
          </Button>
        </div>
      </div>
    </main>
  );
}
