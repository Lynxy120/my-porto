"use client";

import { useId, useRef, useState } from "react";
import {
  ImageIcon,
  Loader2Icon,
  Trash2Icon,
  UploadIcon,
} from "lucide-react";
import { toast } from "sonner";
import { uploadPortfolioAssetAction } from "@/actions/cms.actions";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { convertToWebp } from "@/lib/webp-converter";
import { cn } from "@/lib/utils";

interface ImageUploaderProps {
  folder: "projects" | "experiences" | "certificates";
  value: string[];
  onChange: (urls: string[]) => void;
  multiple?: boolean;
  label?: string;
  maxFiles?: number;
  className?: string;
}

export function ImageUploader({
  folder,
  value,
  onChange,
  multiple = false,
  label = "Image",
  maxFiles = 6,
  className,
}: ImageUploaderProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const limit = multiple ? maxFiles : 1;

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) {
      return;
    }

    const selected = Array.from(files);
    const remaining = Math.max(0, limit - value.length);

    if (remaining === 0) {
      toast.error(`You can upload up to ${limit} image${limit > 1 ? "s" : ""}.`);
      return;
    }

    const batch = selected.slice(0, remaining);
    setUploading(true);

    try {
      const nextUrls = multiple ? [...value] : [];

      for (const file of batch) {
        const converted = await convertToWebp(file);
        const formData = new FormData();
        formData.set("file", converted.blob, converted.fileName);
        formData.set("folder", folder);

        const result = await uploadPortfolioAssetAction(formData);

        if (!result.success || !result.data) {
          throw new Error(result.error ?? "Image upload failed.");
        }

        nextUrls.push(result.data.url);
      }

      onChange(multiple ? nextUrls : nextUrls.slice(0, 1));
      toast.success("Image converted to WebP and uploaded.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Unable to upload the image.",
      );
    } finally {
      setUploading(false);

      if (inputRef.current) {
        inputRef.current.value = "";
      }
    }
  }

  function removeAt(index: number) {
    onChange(value.filter((_, itemIndex) => itemIndex !== index));
  }

  return (
    <div className={cn("space-y-2", className)}>
      <Label htmlFor={inputId}>{label}</Label>
      <input
        id={inputId}
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/jpg,image/webp"
        multiple={multiple}
        className="sr-only"
        onChange={(event) => {
          void handleFiles(event.target.files);
        }}
      />
      <div className="flex flex-wrap gap-2">
        {value.map((url, index) => (
          <div
            key={`${url}-${index}`}
            className="group relative h-24 w-24 overflow-hidden rounded-xl border border-white/60 bg-slate-100 shadow-sm dark:border-sky-500/20 dark:bg-slate-900"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={url}
              alt="Uploaded preview"
              className="h-full w-full object-cover"
            />
            <button
              type="button"
              onClick={() => removeAt(index)}
              aria-label="Remove image"
              className="absolute top-1 right-1 rounded-md bg-slate-950/70 p-1 text-white opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100"
            >
              <Trash2Icon className="size-3.5" />
            </button>
          </div>
        ))}

        {uploading ? (
          <div className="flex h-24 w-24 items-center justify-center rounded-xl border border-dashed border-sky-400/60 bg-sky-500/5">
            <Loader2Icon className="size-5 animate-spin text-sky-500" />
          </div>
        ) : (
          <Button
            type="button"
            variant="outline"
            onClick={() => inputRef.current?.click()}
            disabled={value.length >= limit}
            className="flex h-24 w-24 flex-col gap-1 rounded-xl border-dashed text-xs text-slate-500 dark:text-slate-400"
          >
            {value.length === 0 ? (
              <UploadIcon className="size-5" />
            ) : (
              <ImageIcon className="size-5" />
            )}
            <span>{value.length === 0 ? "Upload" : "Add"}</span>
          </Button>
        )}
      </div>
      <p className="text-xs text-slate-500 dark:text-slate-400">
        PNG/JPG/JPEG are converted to WebP (quality 82%) in your browser before
        upload. Maximum 2 MB per image.
      </p>
    </div>
  );
}
