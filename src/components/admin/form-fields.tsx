"use client";

import type { ChangeEvent } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import type { BilingualList, BilingualText } from "@/types/common";
import {
  selectClass,
  sharedInputClass,
  textareaClass,
} from "@/components/admin/form-styles";

export { selectClass, textareaClass };

interface BilingualTextInputProps {
  label: string;
  value: BilingualText;
  onChange: (value: BilingualText) => void;
  multiline?: boolean;
  rows?: number;
  hint?: string;
}

export function BilingualTextInput({
  label,
  value,
  onChange,
  multiline = false,
  rows = 3,
  hint,
}: BilingualTextInputProps) {
  const renderField = (
    locale: "id" | "en",
    placeholder: string,
  ) => {
    const fieldValue = value[locale];
    const handleChange = (
      event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
    ) => {
      onChange({ ...value, [locale]: event.target.value });
    };

    if (multiline) {
      return (
        <textarea
          value={fieldValue}
          onChange={handleChange}
          rows={rows}
          placeholder={placeholder}
          className={cn(textareaClass, sharedInputClass)}
        />
      );
    }

    return (
      <Input
        value={fieldValue}
        onChange={handleChange}
        placeholder={placeholder}
        className={cn("h-9", sharedInputClass)}
      />
    );
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <Label>{label}</Label>
        {hint ? (
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            {hint}
          </span>
        ) : null}
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        <div className="space-y-1">
          <span className="text-[11px] font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
            ID
          </span>
          {renderField("id", "Tulis dalam Bahasa Indonesia...")}
        </div>
        <div className="space-y-1">
          <span className="text-[11px] font-semibold tracking-wide text-sky-600 uppercase dark:text-sky-400">
            EN
          </span>
          {renderField("en", "English translation...")}
        </div>
      </div>
    </div>
  );
}

interface BilingualListInputProps {
  label: string;
  value: BilingualList;
  onChange: (value: BilingualList) => void;
  rows?: number;
  hint?: string;
}

function splitLines(value: string): string[] {
  return value.split("\n");
}

export function BilingualListInput({
  label,
  value,
  onChange,
  rows = 4,
  hint,
}: BilingualListInputProps) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <Label>{label}</Label>
        <span className="text-[11px] text-slate-500 dark:text-slate-400">
          {hint ?? "One item per line"}
        </span>
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        <div className="space-y-1">
          <span className="text-[11px] font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
            ID
          </span>
          <textarea
            value={value.id.join("\n")}
            onChange={(event) =>
              onChange({ ...value, id: splitLines(event.target.value) })
            }
            rows={rows}
            placeholder="Satu poin per baris..."
            className={cn(textareaClass, sharedInputClass)}
          />
        </div>
        <div className="space-y-1">
          <span className="text-[11px] font-semibold tracking-wide text-sky-600 uppercase dark:text-sky-400">
            EN
          </span>
          <textarea
            value={value.en.join("\n")}
            onChange={(event) =>
              onChange({ ...value, en: splitLines(event.target.value) })
            }
            rows={rows}
            placeholder="One bullet per line..."
            className={cn(textareaClass, sharedInputClass)}
          />
        </div>
      </div>
    </div>
  );
}

interface LinesInputProps {
  label: string;
  value: string[];
  onChange: (value: string[]) => void;
  rows?: number;
  hint?: string;
  placeholder?: string;
}

export function LinesInput({
  label,
  value,
  onChange,
  rows = 3,
  hint,
  placeholder,
}: LinesInputProps) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <Label>{label}</Label>
        <span className="text-[11px] text-slate-500 dark:text-slate-400">
          {hint ?? "One entry per line"}
        </span>
      </div>
      <textarea
        value={value.join("\n")}
        onChange={(event) => onChange(splitLines(event.target.value))}
        rows={rows}
        placeholder={placeholder}
        className={cn(textareaClass, sharedInputClass)}
      />
    </div>
  );
}

export function compactList(values: string[]): string[] {
  return Array.from(
    new Set(values.map((value) => value.trim()).filter((value) => value.length > 0)),
  );
}

export function compactBilingualList(value: BilingualList): BilingualList {
  return { id: compactList(value.id), en: compactList(value.en) };
}

export function trimBilingualText(value: BilingualText): BilingualText {
  return { id: value.id.trim(), en: value.en.trim() };
}
