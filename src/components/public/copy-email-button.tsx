"use client";

import { useEffect, useRef, useState } from "react";
import { CheckIcon, CopyIcon, MailIcon } from "lucide-react";
import { cn } from "cn";
import { useLanguage } from "@/components/public/language-provider";

const EMAIL = "arzhiez12@gmail.com";

interface CopyEmailButtonProps {
  email?: string;
  variant?: "solid" | "outline";
  className?: string;
}

export function CopyEmailButton({
  email = EMAIL,
  variant = "solid",
  className,
}: CopyEmailButtonProps) {
  const { t } = useLanguage();
  const [copied, setCopied] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  async function copyEmail() {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(email);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = email;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
      }

      setCopied(true);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <button
      type="button"
      onClick={copyEmail}
      aria-label={copied ? t("Email tersalin", "Email copied") : t("Salin email", "Copy email")}
      className={cn(
        "inline-flex h-11 items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold transition hover:-translate-y-0.5",
        variant === "solid"
          ? "bg-gradient-to-r from-sky-500 via-blue-600 to-indigo-600 text-white shadow-lg shadow-sky-500/30 hover:shadow-xl"
          : "border border-slate-200/80 bg-white/70 text-slate-700 backdrop-blur-md hover:bg-white dark:border-sky-400/20 dark:bg-slate-900/60 dark:text-slate-200 dark:hover:bg-slate-900/80",
        className,
      )}
    >
      {copied ? (
        <CheckIcon className="size-4 text-emerald-500 dark:text-emerald-400" />
      ) : variant === "solid" ? (
        <MailIcon className="size-4" />
      ) : (
        <CopyIcon className="size-4" />
      )}
      <span className="truncate">
        {copied
          ? t("Copied!", "Copied!")
          : variant === "solid"
            ? email
            : t("Salin Email", "Copy Email")}
        {variant === "outline" ? <span className="sr-only"> {email}</span> : null}
      </span>
    </button>
  );
}
