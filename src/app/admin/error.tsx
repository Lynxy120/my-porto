"use client";

import { useEffect } from "react";
import { AlertTriangleIcon, RotateCcwIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function AdminError({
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
    <div className="relative overflow-hidden rounded-2xl border border-rose-200/70 bg-white/70 p-6 shadow-[0_22px_60px_-45px_rgba(2,132,199,0.55)] backdrop-blur-2xl dark:border-rose-500/20 dark:bg-slate-900/60">
      <div
        aria-hidden
        className="absolute -right-16 -top-16 size-44 rounded-full bg-rose-400/20 blur-3xl dark:bg-rose-500/10"
      />
      <div className="relative flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-rose-500/10 text-rose-500 ring-1 ring-rose-500/20">
            <AlertTriangleIcon className="size-5" />
          </span>
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              Something went wrong
            </h2>
            <p className="mt-1 max-w-xl text-sm text-slate-600 dark:text-slate-400">
              {error.message || "Unable to load admin data."}
            </p>
            {error.digest ? (
              <p className="mt-2 font-mono text-[10px] uppercase tracking-wider text-slate-400 dark:text-slate-500">
                Error ID: {error.digest}
              </p>
            ) : null}
          </div>
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={reset}
          className="shrink-0 gap-2 rounded-xl"
        >
          <RotateCcwIcon className="size-4" />
          Try again
        </Button>
      </div>
    </div>
  );
}
