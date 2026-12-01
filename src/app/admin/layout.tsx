import { redirect } from "next/navigation";
import { getAuthContext } from "@/lib/supabase/server";
import { AdminShell } from "@/components/admin/admin-shell";

export const dynamic = "force-dynamic";

interface AdminLayoutProps {
  children: React.ReactNode;
}

export default async function AdminLayout({ children }: AdminLayoutProps) {
  const { supabase, user, assurance } = await getAuthContext();

  if (!user) {
    redirect("/login?redirectTo=/admin");
  }

  if (assurance?.currentLevel !== "aal2") {
    redirect("/login?step=mfa&redirectTo=/admin");
  }

  const { data: factors } = await supabase.auth.mfa.listFactors();
  const mfaVerified = (factors?.totp?.length ?? 0) > 0;

  return (
    <AdminShell userEmail={user.email ?? "admin"} mfaVerified={mfaVerified}>
      {children}
    </AdminShell>
  );
}
