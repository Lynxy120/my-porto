"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  DatabaseIcon,
  DownloadIcon,
  Loader2Icon,
  TriangleAlertIcon,
  UploadCloudIcon,
} from "lucide-react";
import { toast } from "sonner";
import {
  exportBackupAction,
  restoreBackupAction,
} from "@/actions/cms.actions";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { RestoreResult } from "@/repositories/cms.repository";

export function BackupRestorePanel() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);
  const [lastResult, setLastResult] = useState<RestoreResult | null>(null);

  async function handleExport() {
    setIsExporting(true);

    try {
      const result = await exportBackupAction();

      if (!result.success || !result.data) {
        toast.error(result.error ?? "Unable to export the backup.");
        return;
      }

      const blob = new Blob([JSON.stringify(result.data, null, 2)], {
        type: "application/json",
      });
      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      const date = result.data.exported_at.slice(0, 10);
      link.href = objectUrl;
      link.download = `portfolio-backup-${date}.json`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(objectUrl);

      toast.success("Backup exported as JSON.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Unable to export the backup.",
      );
    } finally {
      setIsExporting(false);
    }
  }

  async function handleRestoreFile(file: File | null) {
    if (!file) {
      return;
    }

    let parsed: unknown;

    try {
      parsed = JSON.parse(await file.text());
    } catch {
      toast.error("The selected file is not valid JSON.");
      return;
    }

    const confirmed = window.confirm(
      "Restore this backup? All current projects, experiences, and certificates will be replaced.",
    );

    if (!confirmed) {
      if (inputRef.current) {
        inputRef.current.value = "";
      }
      return;
    }

    setIsRestoring(true);

    try {
      const result = await restoreBackupAction(parsed);

      if (!result.success || !result.data) {
        toast.error(result.error ?? "Unable to restore the backup.");
        return;
      }

      setLastResult(result.data);
      toast.success("Backup restored successfully.");
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to restore the backup.",
      );
    } finally {
      setIsRestoring(false);

      if (inputRef.current) {
        inputRef.current.value = "";
      }
    }
  }

  return (
    <Card className="border-white/60 bg-white/70 backdrop-blur-md dark:border-sky-500/10 dark:bg-slate-900/60">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <DatabaseIcon className="size-4 text-sky-500" />
          Backup &amp; restore
        </CardTitle>
        <CardDescription>
          Export the entire CMS content as a validated JSON file, or restore it in
          one click.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-2 rounded-xl border border-slate-200/70 bg-white/60 p-3 dark:border-sky-500/15 dark:bg-slate-950/40">
            <p className="text-sm font-medium text-slate-800 dark:text-slate-100">
              Export backup
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Download projects, experiences, and certificates as a{" "}
              <code>.json</code> file.
            </p>
            <Button
              type="button"
              onClick={handleExport}
              disabled={isExporting}
              className="w-full gap-1.5 bg-gradient-to-r from-sky-400 via-blue-500 to-indigo-500 text-white shadow-lg shadow-sky-500/25 hover:opacity-95"
            >
              {isExporting ? (
                <Loader2Icon className="size-4 animate-spin" />
              ) : (
                <DownloadIcon className="size-4" />
              )}
              {isExporting ? "Exporting..." : "Export backup (.json)"}
            </Button>
          </div>

          <div className="space-y-2 rounded-xl border border-rose-200/70 bg-rose-50/50 p-3 dark:border-rose-500/20 dark:bg-rose-500/5">
            <p className="flex items-center gap-1.5 text-sm font-medium text-rose-700 dark:text-rose-300">
              <TriangleAlertIcon className="size-4" />
              Restore backup
            </p>
            <p className="text-xs text-rose-600/80 dark:text-rose-300/80">
              Replaces all current content. The payload is validated with Zod
              before writing.
            </p>
            <input
              ref={inputRef}
              type="file"
              accept="application/json,.json"
              className="sr-only"
              onChange={(event) =>
                void handleRestoreFile(event.target.files?.[0] ?? null)
              }
            />
            <Button
              type="button"
              variant="outline"
              disabled={isRestoring}
              onClick={() => inputRef.current?.click()}
              className="w-full gap-1.5 border-rose-300/70 text-rose-700 hover:bg-rose-100/60 dark:border-rose-500/30 dark:text-rose-300"
            >
              {isRestoring ? (
                <Loader2Icon className="size-4 animate-spin" />
              ) : (
                <UploadCloudIcon className="size-4" />
              )}
              {isRestoring ? "Restoring..." : "Restore from .json"}
            </Button>
          </div>
        </div>

        {lastResult ? (
          <div className="rounded-xl border border-emerald-200/70 bg-emerald-50/60 p-3 text-xs text-emerald-800 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-300">
            Last restore: {lastResult.projects} projects,{" "}
            {lastResult.experiences} experiences, {lastResult.certificates}{" "}
            certificates.
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
