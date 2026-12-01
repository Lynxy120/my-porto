import Link from "next/link";
import { ArrowLeftIcon, ShieldCheckIcon } from "lucide-react";
import { getAuthContext } from "@/lib/supabase/server";
import { AuditRepository } from "@/repositories/audit.repository";
import { AuditLogTable } from "@/components/admin/audit-log-table";

export const dynamic = "force-dynamic";

export default async function AuditLogsPage() {
  const { supabase } = await getAuthContext();
  const auditRepository = new AuditRepository(supabase);
  const logs = await auditRepository.listRecent(100);

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <Link
          href="/admin"
          className="inline-flex items-center gap-1 text-sm font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
        >
          <ArrowLeftIcon className="size-4" />
          Back to overview
        </Link>

        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-sky-500/10 text-sky-600 ring-1 ring-sky-500/20 dark:bg-sky-500/15 dark:text-sky-300">
            <ShieldCheckIcon className="size-5" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
              Audit logs
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Latest 100 authentication and security events.
            </p>
          </div>
        </div>
      </div>

      <AuditLogTable logs={logs} />
    </div>
  );
}
