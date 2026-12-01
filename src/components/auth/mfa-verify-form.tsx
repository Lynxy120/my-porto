"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { KeyRoundIcon, Loader2Icon, ShieldCheckIcon } from "lucide-react";
import {
  verifyTotpAction,
  type MfaActionState,
} from "@/actions/auth.actions";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SignOutButton } from "@/components/auth/sign-out-button";

interface MfaVerifyFormProps {
  factorId: string;
  redirectTo: string;
}

export function MfaVerifyForm({ factorId, redirectTo }: MfaVerifyFormProps) {
  const router = useRouter();
  const [state, formAction, isPending] = useActionState<MfaActionState | null, FormData>(
    verifyTotpAction,
    null,
  );

  useEffect(() => {
    const data = state?.data;

    if (!state?.success || !data) {
      return;
    }

    router.replace(data.redirectTo);
    router.refresh();
  }, [state, router]);

  const hasError = Boolean(state && !state.success);

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3 rounded-2xl border border-sky-200/70 bg-sky-50/70 p-3 text-sm text-sky-900 dark:border-sky-500/20 dark:bg-sky-500/10 dark:text-sky-100">
        <ShieldCheckIcon className="size-5 shrink-0" />
        <p>Open your authenticator app and enter the current 6-digit code.</p>
      </div>

      <form action={formAction} className="space-y-5">
        <input type="hidden" name="factorId" value={factorId} />
        <input type="hidden" name="redirectTo" value={redirectTo} />

        {hasError ? (
          <Alert variant="destructive">
            <AlertDescription>{state?.error}</AlertDescription>
          </Alert>
        ) : null}

        <div className="space-y-2">
          <Label htmlFor="code">Verification code</Label>
          <div className="relative">
            <KeyRoundIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
            <Input
              id="code"
              name="code"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]{6}"
              maxLength={6}
              placeholder="123456"
              required
              autoFocus
              aria-invalid={hasError}
              className="h-12 bg-white/80 pl-10 text-center text-lg tracking-[0.5em] text-slate-900 placeholder:tracking-[0.5em] placeholder:text-slate-300 dark:bg-slate-950/50 dark:text-slate-100"
            />
          </div>
        </div>

        <Button
          type="submit"
          disabled={isPending}
          className="h-10 w-full bg-gradient-to-r from-sky-400 via-blue-500 to-indigo-500 text-white shadow-lg shadow-sky-500/25 hover:opacity-95"
        >
          {isPending ? (
            <Loader2Icon className="size-4 animate-spin" />
          ) : (
            <ShieldCheckIcon className="size-4" />
          )}
          {isPending ? "Verifying..." : "Verify and continue"}
        </Button>
      </form>

      <div className="flex justify-center">
        <SignOutButton />
      </div>
    </div>
  );
}
