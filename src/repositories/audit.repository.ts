import type { SupabaseClient } from "@supabase/supabase-js";
import type {
  AuditAction,
  AuditLogInsert,
  AuditLogRow,
  Database,
  Json,
} from "@/types/database";

export type AuthAuditAction = Extract<
  AuditAction,
  "LOGIN_SUCCESS" | "LOGIN_FAILED" | "MFA_VERIFIED"
>;

export interface IAuditRepository {
  record(entry: AuditLogInsert): Promise<AuditLogRow | null>;
  recordAuthEvent(action: AuthAuditAction, details: Json): Promise<boolean>;
  countRecentLoginFailures(
    ipHash: string,
    windowMinutes: number,
  ): Promise<number>;
  listRecent(limit?: number): Promise<AuditLogRow[]>;
}

export class AuditRepository implements IAuditRepository {
  constructor(private readonly client: SupabaseClient<Database>) {}

  async record(entry: AuditLogInsert): Promise<AuditLogRow | null> {
    const { data, error } = await this.client
      .from("audit_logs")
      .insert(entry)
      .select()
      .single();

    if (error) {
      console.error("Failed to write audit log", error.message);
      return null;
    }

    return data;
  }

  async recordAuthEvent(action: AuthAuditAction, details: Json): Promise<boolean> {
    const { error } = await this.client.rpc("log_auth_event", {
      p_action: action,
      p_details: details,
    });

    if (error) {
      console.error("Failed to write auth audit event", error.message);
      return false;
    }

    return true;
  }

  async countRecentLoginFailures(
    ipHash: string,
    windowMinutes: number,
  ): Promise<number> {
    const { data, error } = await this.client.rpc(
      "count_recent_login_failures",
      {
        p_ip_hash: ipHash,
        p_window_minutes: windowMinutes,
      },
    );

    if (error) {
      console.error("Failed to read login failure count", error.message);
      return 0;
    }

    return data ?? 0;
  }

  async listRecent(limit = 50): Promise<AuditLogRow[]> {
    const { data, error } = await this.client
      .from("audit_logs")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(limit);

    if (error) {
      console.error("Failed to read audit logs", error.message);
      return [];
    }

    return data ?? [];
  }
}
