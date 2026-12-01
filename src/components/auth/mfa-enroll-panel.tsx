"use client";

import { useState, useTransition } from "react";
import { Loader2Icon, QrCodeIcon, ShieldCheckIcon } from "lucide-react";
import {
  enrollTotpAction,
  type TotpEnrollmentData,
} from "@/actions/auth.actions";
import { MfaVerifyForm } from "@/components/auth/mfa-verify-form";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

interface MfaEnrollPanelProps {
  redirectTo: string;
}

export function MfaEnrollPanel({ redirectTo }: MfaEnrollPanelProps) {
  const [enrollment, setEnrollment] = useState<TotpEnrollmentData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleStartEnrollment() {
    setError(null);

    startTransition(async () => {
      const result = await enrollTotpAction();

      if (!result.success || !result.data) {
        setError(result.error ?? "Unable to start two-factor enrollment.");
        return;
      }

      setEnrollment(result.data);
    });
  }

  function formatQrDataUri(qrCode: string): string {
    const utf8Prefix = "data:image/svg+xml;utf-8,";

    if (qrCode.startsWith(utf8Prefix)) {
      const rawSvg = qrCode.slice(utf8Prefix.length);
      const encodedSvg = rawSvg.trimStart().startsWith("<")
        ? encodeURIComponent(rawSvg)
        : rawSvg;

      return `data:image/svg+xml;charset=utf-8,${encodedSvg}`;
    }

    if (qrCode.startsWith("data:")) {
      return qrCode;
    }

    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(qrCode)}`;
  }

  if (enrollment) {
    const qrSource = formatQrDataUri(enrollment.qrCode);

    return (
      <div className="space-y-5">
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="rounded-2xl bg-white p-3 shadow-sm ring-1 ring-slate-200">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={qrSource}
              alt="Authenticator QR code"
              width={176}
              height={176}
              className="h-44 w-44"
            />
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Scan the QR code with Google Authenticator, Authy, or any TOTP app.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200/80 bg-slate-50/80 p-3 text-center dark:border-sky-500/20 dark:bg-slate-950/40">
          <p className="text-xs font-medium text-slate-500 uppercase tracking-wide dark:text-slate-400">
            Manual setup key
          </p>
          <code className="mt-1 block break-all text-sm font-semibold text-slate-800 dark:text-slate-100">
            {enrollment.secret}
          </code>
        </div>

        <MfaVerifyForm factorId={enrollment.factorId} redirectTo={redirectTo} />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {error ? (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : null}

      <div className="flex flex-col items-center gap-3 text-center">
        <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-100 text-sky-600 dark:bg-sky-500/15 dark:text-sky-300">
          <QrCodeIcon className="size-7" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            Enable two-factor authentication
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Every admin session must be promoted to AAL2 with a TOTP code. Set
            up your authenticator app to continue.
          </p>
        </div>
      </div>

      <Button
        type="button"
        disabled={isPending}
        onClick={handleStartEnrollment}
        className="h-10 w-full bg-gradient-to-r from-sky-400 via-blue-500 to-indigo-500 text-white shadow-lg shadow-sky-500/25 hover:opacity-95"
      >
        {isPending ? (
          <Loader2Icon className="size-4 animate-spin" />
        ) : (
          <ShieldCheckIcon className="size-4" />
        )}
        {isPending ? "Preparing enrollment..." : "Set up authenticator app"}
      </Button>

      <div className="flex justify-center">
        <SignOutButton />
      </div>
    </div>
  );
}
