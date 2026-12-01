import type { AuditLogRow, Json } from "@/types/database";
import { Badge } from "@/components/ui/badge";

interface AuditLogTableProps {
  logs: AuditLogRow[];
}

const severityClasses: Record<string, string> = {
  INFO: "bg-sky-500/10 text-sky-700 ring-1 ring-sky-500/20 dark:bg-sky-500/15 dark:text-sky-300",
  WARNING:
    "bg-amber-500/10 text-amber-700 ring-1 ring-amber-500/20 dark:bg-amber-500/15 dark:text-amber-300",
  CRITICAL:
    "bg-rose-500/10 text-rose-700 ring-1 ring-rose-500/20 dark:bg-rose-500/15 dark:text-rose-300",
};

function formatTimestamp(value: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function summarizeDetails(details: Json): string {
  if (details === null || typeof details !== "object" || Array.isArray(details)) {
    return String(details);
  }

  const entries = Object.entries(details).filter(([, value]) => value != null);

  if (entries.length === 0) {
    return "No metadata";
  }

  return entries
    .map(([key, value]) => {
      const rendered =
        typeof value === "object" ? JSON.stringify(value) : String(value);
      return `${key}: ${rendered}`;
    })
    .join(" · ");
}

export function AuditLogTable({ logs }: AuditLogTableProps) {
  if (logs.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white/50 p-8 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900/40 dark:text-slate-400">
        No audit activity recorded yet.
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-white/60 bg-white/70 shadow-sm backdrop-blur-md dark:border-sky-500/10 dark:bg-slate-900/60">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b border-slate-200/80 bg-slate-50/80 text-xs uppercase tracking-wide text-slate-500 dark:border-slate-800 dark:bg-slate-950/40 dark:text-slate-400">
            <tr>
              <th className="px-4 py-3 font-medium">Timestamp</th>
              <th className="px-4 py-3 font-medium">Action</th>
              <th className="px-4 py-3 font-medium">Entity</th>
              <th className="px-4 py-3 font-medium">Severity</th>
              <th className="px-4 py-3 font-medium">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800">
            {logs.map((log) => (
              <tr
                key={log.id}
                className="align-top transition-colors hover:bg-sky-50/50 dark:hover:bg-sky-500/5"
              >
                <td className="whitespace-nowrap px-4 py-3 text-slate-600 dark:text-slate-400">
                  {formatTimestamp(log.created_at)}
                </td>
                <td className="whitespace-nowrap px-4 py-3 font-medium text-slate-900 dark:text-slate-100">
                  {log.action}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-slate-600 dark:text-slate-400">
                  {log.entity}
                </td>
                <td className="whitespace-nowrap px-4 py-3">
                  <Badge
                    variant="secondary"
                    className={severityClasses[log.severity] ?? ""}
                  >
                    {log.severity}
                  </Badge>
                </td>
                <td className="max-w-md px-4 py-3">
                  <code className="block truncate text-xs text-slate-600 dark:text-slate-400">
                    {summarizeDetails(log.details)}
                  </code>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
