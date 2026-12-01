"use client";

import { useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  AwardIcon,
  Loader2Icon,
  PencilIcon,
  PlusIcon,
  Trash2Icon,
} from "lucide-react";
import { toast } from "sonner";
import {
  createCertificateAction,
  deleteCertificateAction,
  updateCertificateAction,
} from "@/actions/cms.actions";
import {
  BilingualTextInput,
  trimBilingualText,
} from "@/components/admin/form-fields";
import { ImageUploader } from "@/components/admin/image-uploader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { certificateRowToInput } from "@/lib/cms-mappers";
import { cn } from "@/lib/utils";
import type { CertificateRow } from "@/types/database";
import type { CertificateInput } from "@/validators/cms.validator";

const fieldClass =
  "bg-white/80 text-slate-900 placeholder:text-slate-400 dark:bg-slate-950/50 dark:text-slate-100";

function emptyCertificateInput(): CertificateInput {
  return {
    title: { id: "", en: "" },
    issuer: "",
    issue_date: "",
    credential_url: null,
    image_url: "",
    sort_order: 0,
  };
}

function displayTitle(row: CertificateRow): string {
  const title = row.title;

  if (title && typeof title === "object" && !Array.isArray(title)) {
    const record = title as Record<string, unknown>;
    const en = typeof record.en === "string" ? record.en : "";
    const id = typeof record.id === "string" ? record.id : "";
    return en || id || row.issuer;
  }

  return row.issuer;
}

interface CertificateManagerProps {
  certificates: CertificateRow[];
}

export function CertificateManager({
  certificates,
}: CertificateManagerProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<CertificateRow | null>(null);
  const [form, setForm] = useState<CertificateInput>(emptyCertificateInput());
  const [isSaving, startSaving] = useTransition();
  const [busyId, setBusyId] = useState<string | null>(null);

  function openCreate() {
    setEditing(null);
    setForm(emptyCertificateInput());
    setOpen(true);
  }

  function openEdit(row: CertificateRow) {
    setEditing(row);
    setForm(certificateRowToInput(row));
    setOpen(true);
  }

  function update<K extends keyof CertificateInput>(
    key: K,
    value: CertificateInput[K],
  ) {
    setForm((previous) => ({ ...previous, [key]: value }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (form.image_url.trim().length === 0) {
      toast.error("Upload the certificate image before saving.");
      return;
    }

    const normalized: CertificateInput = {
      ...form,
      title: trimBilingualText(form.title),
      issuer: form.issuer.trim(),
      issue_date: form.issue_date.trim(),
      image_url: form.image_url.trim(),
    };

    startSaving(async () => {
      const result = editing
        ? await updateCertificateAction(editing.id, normalized)
        : await createCertificateAction(normalized);

      if (!result.success) {
        toast.error(result.error ?? "Unable to save the certificate.");
        return;
      }

      toast.success(editing ? "Certificate updated." : "Certificate created.");
      setOpen(false);
      router.refresh();
    });
  }

  function handleDelete(row: CertificateRow) {
    const confirmed = window.confirm(
      `Delete "${displayTitle(row)}"? This cannot be undone.`,
    );

    if (!confirmed) {
      return;
    }

    setBusyId(row.id);

    startSaving(async () => {
      const result = await deleteCertificateAction(row.id);

      if (!result.success) {
        toast.error(result.error ?? "Unable to delete the certificate.");
        setBusyId(null);
        return;
      }

      toast.success("Certificate deleted.");
      router.refresh();
      setBusyId(null);
    });
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
            Certificates
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Credentials displayed in the public 3D coverflow gallery.
          </p>
        </div>
        <Button
          type="button"
          onClick={openCreate}
          className="h-9 gap-1.5 bg-gradient-to-r from-sky-400 via-blue-500 to-indigo-500 text-white shadow-lg shadow-sky-500/25 hover:opacity-95"
        >
          <PlusIcon className="size-4" />
          New certificate
        </Button>
      </div>

      {certificates.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white/50 p-10 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900/40 dark:text-slate-400">
          No certificates yet. Upload your first credential.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {certificates.map((row) => {
            const busy = busyId === row.id;

            return (
              <div
                key={row.id}
                className="group overflow-hidden rounded-2xl border border-white/60 bg-white/70 shadow-sm backdrop-blur-md dark:border-sky-500/10 dark:bg-slate-900/60"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={row.image_url}
                    alt={displayTitle(row)}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                  <span className="absolute top-2 left-2 inline-flex items-center gap-1 rounded-full bg-slate-950/70 px-2 py-0.5 text-[11px] text-white">
                    <AwardIcon className="size-3" />
                    Sort {row.sort_order}
                  </span>
                </div>
                <div className="space-y-3 p-4">
                  <div>
                    <p className="line-clamp-2 font-medium text-slate-900 dark:text-slate-100">
                      {displayTitle(row)}
                    </p>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      {row.issuer} · {row.issue_date}
                    </p>
                  </div>
                  <div className="flex items-center justify-end gap-1.5">
                    {busy ? (
                      <Loader2Icon className="size-4 animate-spin text-sky-500" />
                    ) : null}
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={busy}
                      onClick={() => openEdit(row)}
                    >
                      <PencilIcon className="size-3.5" />
                      Edit
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      disabled={busy}
                      onClick={() => handleDelete(row)}
                      aria-label="Delete certificate"
                      className="text-rose-500 hover:text-rose-600"
                    >
                      <Trash2Icon className="size-4" />
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent
          side="right"
          className="w-full overflow-y-auto p-4 sm:max-w-xl"
        >
          <SheetHeader className="px-0">
            <SheetTitle>
              {editing ? "Edit certificate" : "New certificate"}
            </SheetTitle>
            <SheetDescription>
              Certificate images are converted to WebP before upload.
            </SheetDescription>
          </SheetHeader>

          <form onSubmit={handleSubmit} className="space-y-4 pb-6">
            <BilingualTextInput
              label="Certificate title"
              value={form.title}
              onChange={(value) => update("title", value)}
            />

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="issuer">Issuer</Label>
                <Input
                  id="issuer"
                  value={form.issuer}
                  onChange={(event) => update("issuer", event.target.value)}
                  placeholder="Dicoding / Coursera"
                  className={cn("h-9", fieldClass)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="issue_date">Issue date</Label>
                <Input
                  id="issue_date"
                  value={form.issue_date}
                  onChange={(event) => update("issue_date", event.target.value)}
                  placeholder="September 2025"
                  className={cn("h-9", fieldClass)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="credential_url">Credential URL</Label>
                <Input
                  id="credential_url"
                  value={form.credential_url ?? ""}
                  onChange={(event) =>
                    update(
                      "credential_url",
                      event.target.value.length > 0 ? event.target.value : null,
                    )
                  }
                  placeholder="https://..."
                  className={cn("h-9", fieldClass)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="certificate_sort">Sort order</Label>
                <Input
                  id="certificate_sort"
                  type="number"
                  min={0}
                  value={form.sort_order}
                  onChange={(event) =>
                    update(
                      "sort_order",
                      Number.parseInt(event.target.value, 10) || 0,
                    )
                  }
                  className={cn("h-9", fieldClass)}
                />
              </div>
            </div>

            <ImageUploader
              folder="certificates"
              label="Certificate image"
              value={form.image_url ? [form.image_url] : []}
              onChange={(urls) => update("image_url", urls[0] ?? "")}
            />

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isSaving}
                className="gap-1.5 bg-gradient-to-r from-sky-400 via-blue-500 to-indigo-500 text-white shadow-lg shadow-sky-500/25 hover:opacity-95"
              >
                {isSaving ? (
                  <Loader2Icon className="size-4 animate-spin" />
                ) : null}
                {isSaving ? "Saving..." : editing ? "Save changes" : "Create"}
              </Button>
            </div>
          </form>
        </SheetContent>
      </Sheet>
    </div>
  );
}
