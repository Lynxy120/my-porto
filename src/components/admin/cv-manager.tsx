"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  ExternalLinkIcon,
  FileTextIcon,
  Loader2Icon,
  UploadIcon,
} from "lucide-react";
import { toast } from "sonner";
import { replaceActiveCvAction } from "@/actions/cms.actions";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const MAX_CV_BYTES = 5 * 1024 * 1024;

interface CvManagerProps {
  currentUrl: string | null;
  updatedAt: string | null;
}

function formatUpdatedAt(value: string | null): string {
  if (!value) {
    return "No active CV uploaded yet";
  }

  return `Last updated ${new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value))}`;
}

export function CvManager({ currentUrl, updatedAt }: CvManagerProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [isUploading, startUpload] = useTransition();
  const [fileName, setFileName] = useState<string | null>(null);

  function handleFile(file: File | null) {
    if (!file) {
      return;
    }

    if (file.type !== "application/pdf") {
      toast.error("Select a PDF file.");
      return;
    }

    if (file.size > MAX_CV_BYTES) {
      toast.error("The CV must be 5 MB or smaller.");
      return;
    }

    setFileName(file.name);

    const formData = new FormData();
    formData.set("file", file);

    startUpload(async () => {
      const result = await replaceActiveCvAction(formData);

      if (!result.success) {
        toast.error(result.error ?? "Unable to replace the CV.");
        return;
      }

      toast.success("Active CV replaced.");
      router.refresh();

      if (inputRef.current) {
        inputRef.current.value = "";
      }
    });
  }

  return (
    <Card className="border-white/60 bg-white/70 backdrop-blur-md dark:border-sky-500/10 dark:bg-slate-900/60">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <FileTextIcon className="size-4 text-sky-500" />
          Active CV manager
        </CardTitle>
        <CardDescription>
          Upload a new PDF to instantly replace{" "}
          <code className="rounded bg-slate-100 px-1 py-0.5 text-[11px] dark:bg-slate-800">
            cv/active-cv.pdf
          </code>
          . Maximum 5 MB.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <input
            ref={inputRef}
            type="file"
            accept="application/pdf"
            className="sr-only"
            onChange={(event) => handleFile(event.target.files?.[0] ?? null)}
          />
          <Button
            type="button"
            disabled={isUploading}
            onClick={() => inputRef.current?.click()}
            className="gap-1.5 bg-gradient-to-r from-sky-400 via-blue-500 to-indigo-500 text-white shadow-lg shadow-sky-500/25 hover:opacity-95"
          >
            {isUploading ? (
              <Loader2Icon className="size-4 animate-spin" />
            ) : (
              <UploadIcon className="size-4" />
            )}
            {isUploading ? "Uploading..." : "Upload new CV"}
          </Button>

          {currentUrl ? (
            <Button
              variant="outline"
              size="sm"
              render={
                <a
                  href={currentUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                />
              }
            >
              <ExternalLinkIcon className="size-3.5" />
              Open active PDF
            </Button>
          ) : null}

          <span className="text-xs text-slate-500 dark:text-slate-400">
            {fileName ? `Selected: ${fileName}` : formatUpdatedAt(updatedAt)}
          </span>
        </div>

        {currentUrl ? (
          <div className="overflow-hidden rounded-xl border border-slate-200/80 bg-slate-50 dark:border-sky-500/20 dark:bg-slate-950/40">
            <iframe
              src={currentUrl}
              title="Active CV preview"
              className="h-[420px] w-full"
            />
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/60 p-8 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-950/40 dark:text-slate-400">
            No active CV found. Upload a PDF to publish the download button.
          </div>
        )}
      </CardContent>
    </Card>
  );
}
