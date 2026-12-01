"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2Icon, LockIcon, LogInIcon, MailIcon } from "lucide-react";
import { loginAction, type LoginActionState } from "@/actions/auth.actions";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface LoginFormProps {
  redirectTo: string;
}

export function LoginForm({ redirectTo }: LoginFormProps) {
  const router = useRouter();
  const [state, formAction, isPending] = useActionState<LoginActionState | null, FormData>(
    loginAction,
    null,
  );

  useEffect(() => {
    const data = state?.data;

    if (!state?.success || !data) {
      return;
    }

    const target = data.requiresMfa
      ? `/login?step=mfa&redirectTo=${encodeURIComponent(data.redirectTo)}`
      : data.redirectTo;

    router.replace(target);
    router.refresh();
  }, [state, router]);

  const hasError = Boolean(state && !state.success);

  return (
    <form action={formAction} className="space-y-5">
      <input type="hidden" name="redirectTo" value={redirectTo} />

      {hasError ? (
        <Alert variant="destructive">
          <AlertDescription>{state?.error}</AlertDescription>
        </Alert>
      ) : null}

      <div className="space-y-2">
        <Label htmlFor="email">Email address</Label>
        <div className="relative">
          <MailIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="admin@example.com"
            required
            aria-invalid={hasError}
            className="h-10 bg-white/80 pl-10 text-slate-900 placeholder:text-slate-400 dark:bg-slate-950/50 dark:text-slate-100"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="password">Password</Label>
        <div className="relative">
          <LockIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            placeholder="Enter your password"
            required
            aria-invalid={hasError}
            className="h-10 bg-white/80 pl-10 text-slate-900 placeholder:text-slate-400 dark:bg-slate-950/50 dark:text-slate-100"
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
          <LogInIcon className="size-4" />
        )}
        {isPending ? "Signing in..." : "Sign in"}
      </Button>

      <p className="text-center text-xs text-slate-500 dark:text-slate-400">
        Login is limited to 5 attempts per 15 minutes. All activity is audited.
      </p>
    </form>
  );
}
