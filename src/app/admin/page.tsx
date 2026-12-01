import Link from "next/link";
import {
  ActivityIcon,
  ArrowRightIcon,
  ShieldCheckIcon,
  TriangleAlertIcon,
  UserIcon,
} from "lucide-react";
import { getAuthContext } from "@/lib/supabase/server";
import { AuditRepository } from "@/repositories/audit.repository";
import { AuditLogTable } from "@/components/admin/audit-log-table";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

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

export default async function AdminOverviewPage() {
  const { supabase, user } = await getAuthContext();
  const auditRepository = new AuditRepository(supabase);
  const recentLogs = await auditRepository.listRecent(10);

  const warningCount = recentLogs.filter(
    (log) => log.severity === "WARNING",
  ).length;
  const criticalCount = recentLogs.filter(
    (log) => log.severity === "CRITICAL",
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <p className="text-sm font-medium text-sky-600 dark:text-sky-400">
          Security overview
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-50">
          Admin session is protected
        </h1>
        <p className="max-w-2xl text-sm text-slate-600 dark:text-slate-400">
          Your session is verified at AAL2 with TOTP. Every login attempt and MFA
          verification is written to the audit trail.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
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
              AAL2
              <Badge
                variant="secondary"
                className="bg-emerald-500/10 text-emerald-700 ring-1 ring-emerald-500/20 dark:bg-emerald-500/15 dark:text-emerald-300"
              >
                MFA verified
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-slate-500 dark:text-slate-400">
            TOTP factor confirmed for this session.
          </CardContent>
        </Card>

        <Card className="border-white/60 bg-white/70 backdrop-blur-md dark:border-sky-500/10 dark:bg-slate-900/60">
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-2">
              <TriangleAlertIcon className="size-4" />
              Warnings
            </CardDescription>
            <CardTitle className="text-2xl">{warningCount}</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-slate-500 dark:text-slate-400">
            Within the latest 10 audit events.
          </CardContent>
        </Card>

        <Card className="border-white/60 bg-white/70 backdrop-blur-md dark:border-sky-500/10 dark:bg-slate-900/60">
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-2">
              <ActivityIcon className="size-4" />
              Critical events
            </CardDescription>
            <CardTitle className="text-2xl">{criticalCount}</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-slate-500 dark:text-slate-400">
            No critical event should appear during normal operation.
          </CardContent>
        </Card>
      </div>

      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            Recent audit activity
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Login, failed login, and MFA verification events.
          </p>
        </div>
        <Link
          href="/admin/audit-logs"
          className="inline-flex items-center gap-1 text-sm font-medium text-sky-600 hover:text-sky-700 dark:text-sky-400 dark:hover:text-sky-300"
        >
          View all
          <ArrowRightIcon className="size-4" />
        </Link>
      </div>

      <AuditLogTable logs={recentLogs} />
    </div>
  );
}
