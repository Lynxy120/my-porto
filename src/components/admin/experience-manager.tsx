"use client";

import { useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  BriefcaseIcon,
  Loader2Icon,
  PencilIcon,
  PlusIcon,
  SparklesIcon,
  Trash2Icon,
} from "lucide-react";
import { toast } from "sonner";
import {
  createExperienceAction,
  deleteExperienceAction,
  translateExperienceAction,
  updateExperienceAction,
} from "@/actions/cms.actions";
import {
  BilingualListInput,
  BilingualTextInput,
  LinesInput,
  compactBilingualList,
  compactList,
  selectClass,
  trimBilingualText,
} from "@/components/admin/form-fields";
import { ImageUploader } from "@/components/admin/image-uploader";
import { Badge } from "@/components/ui/badge";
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
import { experienceRowToInput } from "@/lib/cms-mappers";
import { cn } from "@/lib/utils";
import type { ExperienceRow } from "@/types/database";
import type { ExperienceInput } from "@/validators/cms.validator";

const fieldClass =
  "bg-white/80 text-slate-900 placeholder:text-slate-400 dark:bg-slate-950/50 dark:text-slate-100";

const typeStyles: Record<string, string> = {
  Competition:
    "bg-amber-500/10 text-amber-700 ring-1 ring-amber-500/20 dark:bg-amber-500/15 dark:text-amber-300",
  Internship:
    "bg-emerald-500/10 text-emerald-700 ring-1 ring-emerald-500/20 dark:bg-emerald-500/15 dark:text-emerald-300",
  Organization:
    "bg-sky-500/10 text-sky-700 ring-1 ring-sky-500/20 dark:bg-sky-500/15 dark:text-sky-300",
};

function emptyExperienceInput(): ExperienceInput {
  return {
    role_title: { id: "", en: "" },
    organization: "",
    type: "Competition",
    period: "",
    highlights: { id: [], en: [] },
    tags: [],
    image_url: null,
    sort_order: 0,
  };
}

function displayTitle(row: ExperienceRow): string {
  const title = row.role_title;

  if (title && typeof title === "object" && !Array.isArray(title)) {
    const record = title as Record<string, unknown>;
    const en = typeof record.en === "string" ? record.en : "";
    const id = typeof record.id === "string" ? record.id : "";
    return en || id || row.organization;
  }

  return row.organization;
}

interface ExperienceManagerProps {
  experiences: ExperienceRow[];
}

export function ExperienceManager({ experiences }: ExperienceManagerProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<ExperienceRow | null>(null);
  const [form, setForm] = useState<ExperienceInput>(emptyExperienceInput());
  const [isSaving, startSaving] = useTransition();
  const [isTranslating, startTranslating] = useTransition();
  const [busyId, setBusyId] = useState<string | null>(null);

  function openCreate() {
    setEditing(null);
    setForm(emptyExperienceInput());
    setOpen(true);
  }

  function openEdit(row: ExperienceRow) {
    setEditing(row);
    setForm(experienceRowToInput(row));
    setOpen(true);
  }

  function update<K extends keyof ExperienceInput>(
    key: K,
    value: ExperienceInput[K],
  ) {
    setForm((previous) => ({ ...previous, [key]: value }));
  }

  function handleTranslate() {
    startTranslating(async () => {
      const result = await translateExperienceAction({
        role_title: form.role_title,
        highlights: form.highlights,
      });

      if (!result.success || !result.data) {
        toast.error(result.error ?? "Unable to translate the content.");
        return;
      }

      setForm((previous) => ({
        ...previous,
        role_title: result.data!.role_title,
        highlights: result.data!.highlights,
      }));

      toast.success("English fields updated. Review them before saving.");
    });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const normalized: ExperienceInput = {
      ...form,
      role_title: trimBilingualText(form.role_title),
      organization: form.organization.trim(),
      period: form.period.trim(),
      highlights: compactBilingualList(form.highlights),
      tags: compactList(form.tags),
    };

    startSaving(async () => {
      const result = editing
        ? await updateExperienceAction(editing.id, normalized)
        : await createExperienceAction(normalized);

      if (!result.success) {
        toast.error(result.error ?? "Unable to save the experience.");
        return;
      }

      toast.success(editing ? "Experience updated." : "Experience created.");
      setOpen(false);
      router.refresh();
    });
  }

  function handleDelete(row: ExperienceRow) {
    const confirmed = window.confirm(
      `Delete "${displayTitle(row)}"? This cannot be undone.`,
    );

    if (!confirmed) {
      return;
    }

    setBusyId(row.id);

    startSaving(async () => {
      const result = await deleteExperienceAction(row.id);

      if (!result.success) {
        toast.error(result.error ?? "Unable to delete the experience.");
        setBusyId(null);
        return;
      }

      toast.success("Experience deleted.");
      router.refresh();
      setBusyId(null);
    });
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
            Experiences
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Competitions, internships, and organizations shown on the public
            timeline.
          </p>
        </div>
        <Button
          type="button"
          onClick={openCreate}
          className="h-9 gap-1.5 bg-gradient-to-r from-sky-400 via-blue-500 to-indigo-500 text-white shadow-lg shadow-sky-500/25 hover:opacity-95"
        >
          <PlusIcon className="size-4" />
          New experience
        </Button>
      </div>

      {experiences.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white/50 p-10 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900/40 dark:text-slate-400">
          No experiences yet. Add your first competition, internship, or
          organization.
        </div>
      ) : (
        <div className="grid gap-3">
          {experiences.map((row) => {
            const busy = busyId === row.id;

            return (
              <div
                key={row.id}
                className="flex flex-col gap-3 rounded-2xl border border-white/60 bg-white/70 p-4 shadow-sm backdrop-blur-md dark:border-sky-500/10 dark:bg-slate-900/60 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 items-start gap-3">
                  {row.image_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={row.image_url}
                      alt=""
                      className="h-12 w-12 shrink-0 rounded-xl object-cover ring-1 ring-slate-200 dark:ring-slate-700"
                    />
                  ) : (
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-sky-500/10 text-sky-600 dark:bg-sky-500/15 dark:text-sky-300">
                      <BriefcaseIcon className="size-5" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate font-medium text-slate-900 dark:text-slate-100">
                        {displayTitle(row)}
                      </p>
                      <Badge
                        variant="secondary"
                        className={typeStyles[row.type] ?? ""}
                      >
                        {row.type}
                      </Badge>
                    </div>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      {row.organization} · {row.period}
                    </p>
                    <div className="mt-1 flex flex-wrap gap-1">
                      {row.tags.slice(0, 6).map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 sm:shrink-0">
                  <span className="mr-2 text-xs text-slate-500 dark:text-slate-400">
                    Sort {row.sort_order}
                  </span>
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
                    aria-label="Delete experience"
                    className="text-rose-500 hover:text-rose-600"
                  >
                    <Trash2Icon className="size-4" />
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent
          side="right"
          className="w-full overflow-y-auto p-4 sm:max-w-2xl"
        >
          <SheetHeader className="px-0">
            <SheetTitle>
              {editing ? "Edit experience" : "New experience"}
            </SheetTitle>
            <SheetDescription>
              Bilingual content with async WebP documentation upload.
            </SheetDescription>
          </SheetHeader>

          <form onSubmit={handleSubmit} className="space-y-4 pb-6">
            <BilingualTextInput
              label="Role / achievement title"
              value={form.role_title}
              onChange={(value) => update("role_title", value)}
            />

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="organization">Organization</Label>
                <Input
                  id="organization"
                  value={form.organization}
                  onChange={(event) =>
                    update("organization", event.target.value)
                  }
                  placeholder="Hackathon organizer / company"
                  className={cn("h-9", fieldClass)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="period">Period</Label>
                <Input
                  id="period"
                  value={form.period}
                  onChange={(event) => update("period", event.target.value)}
                  placeholder="Aug 2025 - Oct 2025"
                  className={cn("h-9", fieldClass)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="type">Type</Label>
                <select
                  id="type"
                  value={form.type}
                  onChange={(event) =>
                    update(
                      "type",
                      event.target.value as ExperienceInput["type"],
                    )
                  }
                  className={cn(selectClass, fieldClass)}
                >
                  <option value="Competition">Competition</option>
                  <option value="Internship">Internship</option>
                  <option value="Organization">Organization</option>
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="experience_sort">Sort order</Label>
                <Input
                  id="experience_sort"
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

            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
                Highlights
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isTranslating}
                onClick={handleTranslate}
                className="gap-1.5"
              >
                {isTranslating ? (
                  <Loader2Icon className="size-3.5 animate-spin" />
                ) : (
                  <SparklesIcon className="size-3.5" />
                )}
                {isTranslating ? "Translating..." : "Auto-Translate ke EN"}
              </Button>
            </div>

            <BilingualListInput
              label="Highlight bullets"
              value={form.highlights}
              onChange={(value) => update("highlights", value)}
            />

            <LinesInput
              label="Tags"
              value={form.tags}
              onChange={(value) => update("tags", value)}
              placeholder={"Python\nMachine Learning\nTeam Lead"}
            />

            <ImageUploader
              folder="experiences"
              label="Documentation image"
              value={form.image_url ? [form.image_url] : []}
              onChange={(urls) => update("image_url", urls[0] ?? null)}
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
