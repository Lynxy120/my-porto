import {
  KeyRoundIcon,
  SettingsIcon,
  ShieldCheckIcon,
  UserIcon,
} from "lucide-react";
import { getAuthContext } from "@/lib/supabase/server";
import { CmsRepository } from "@/repositories/cms.repository";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { CvManager } from "@/components/admin/cv-manager";
import { BackupRestorePanel } from "@/components/admin/backup-restore";

export const dynamic = "force-dynamic";

function formatTimestamp(value: string | null | undefined): string {
  if (!value) {
    return "Not available";
  }

  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export default async function AdminSettingsPage() {
  const { supabase, user, assurance } = await getAuthContext();
  const repository = new CmsRepository(supabase);

  const [factorsResult, cvAssetsResult] = await Promise.allSettled([
    supabase.auth.mfa.listFactors(),
    repository.listAssets("cv"),
  ]);

  const totpFactors =
    factorsResult.status === "fulfilled"
      ? factorsResult.value.data?.totp ?? []
      : [];
  const cvAssets =
    cvAssetsResult.status === "fulfilled" ? cvAssetsResult.value : [];

  const activeCv = cvAssets.find((asset) => asset.name === "active-cv.pdf");
  const activeCvUrl = activeCv
    ? `${activeCv.url}?v=${encodeURIComponent(activeCv.updatedAt ?? "active")}`
    : null;

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-sky-500/10 text-sky-600 ring-1 ring-sky-500/20 dark:bg-sky-500/15 dark:text-sky-300">
          <SettingsIcon className="size-5" />
        </div>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
            Settings
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            CV manager, JSON backup and restore, and security posture.
          </p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <Card className="border-white/60 bg-white/70 backdrop-blur-md dark:border-sky-500/10 dark:bg-slate-900/60">
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-2">
              <UserIcon className="size-4" />
              Signed in as
            </CardDescription>
            <CardTitle className="truncate text-base">
              {user?.email ?? "Admin"}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-slate-500 dark:text-slate-400">
            Last sign-in: {formatTimestamp(user?.last_sign_in_at)}
          </CardContent>
        </Card>

        <Card className="border-white/60 bg-white/70 backdrop-blur-md dark:border-sky-500/10 dark:bg-slate-900/60">
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-2">
              <ShieldCheckIcon className="size-4" />
              Assurance level
            </CardDescription>
            <CardTitle className="flex items-center gap-2 text-base">
              {(assurance?.currentLevel ?? "aal1").toUpperCase()}
              <Badge
                variant="secondary"
                className="bg-emerald-500/10 text-emerald-700 ring-1 ring-emerald-500/20 dark:bg-emerald-500/15 dark:text-emerald-300"
              >
                Session verified
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-slate-500 dark:text-slate-400">
            Next required level:{" "}
            {(assurance?.nextLevel ?? "aal2").toUpperCase()}
          </CardContent>
        </Card>

        <Card className="border-white/60 bg-white/70 backdrop-blur-md dark:border-sky-500/10 dark:bg-slate-900/60">
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-2">
              <KeyRoundIcon className="size-4" />
              TOTP authenticators
            </CardDescription>
            <CardTitle className="text-2xl">{totpFactors.length}</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-slate-500 dark:text-slate-400">
            {totpFactors.length > 0
              ? "Two-factor authentication is active for this account."
              : "No verified TOTP factor found. Enroll one at login."}
          </CardContent>
        </Card>
      </div>

      <CvManager
        currentUrl={activeCvUrl}
        updatedAt={activeCv?.updatedAt ?? null}
      />

      <BackupRestorePanel />

      <Card className="border-amber-200/70 bg-amber-50/60 dark:border-amber-500/20 dark:bg-amber-500/5">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base text-amber-800 dark:text-amber-300">
            <ShieldCheckIcon className="size-4" />
            Security reminder
          </CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-amber-700/90 dark:text-amber-200/80">
          Every project, experience, certificate, CV, translation, and backup
          action is recorded in the audit log. Keep your TOTP device and the{" "}
          <code className="rounded bg-amber-100/70 px-1 py-0.5 text-[11px] dark:bg-amber-500/10">
            AUDIT_HASH_SALT
          </code>{" "}
          secret safe.
        </CardContent>
      </Card>
    </div>
  );
}
