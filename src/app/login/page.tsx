import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/login-form";
import { MfaEnrollPanel } from "@/components/auth/mfa-enroll-panel";
import { MfaVerifyForm } from "@/components/auth/mfa-verify-form";

export const dynamic = "force-dynamic";

interface LoginPageProps {
  searchParams: Promise<{
    step?: string;
    redirectTo?: string;
  }>;
}

function normalizeRedirect(value: string | undefined): string {
  if (
    value &&
    value.startsWith("/") &&
    !value.startsWith("//") &&
    !value.startsWith("/login")
  ) {
    return value;
  }

  return "/admin";
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const redirectTo = normalizeRedirect(params.redirectTo);
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    const { data: assurance } =
      await supabase.auth.mfa.getAuthenticatorAssuranceLevel();

    if (assurance?.currentLevel === "aal2") {
      redirect(redirectTo);
    }

    const { data: factors } = await supabase.auth.mfa.listFactors();
    const verifiedFactors = factors?.totp ?? [];

    if (verifiedFactors.length > 0) {
      return (
        <AuthShell
          title="Two-factor verification"
          description="Your password was accepted. Confirm the session with your authenticator app to reach the admin console."
        >
          <MfaVerifyForm
            factorId={verifiedFactors[0].id}
            redirectTo={redirectTo}
          />
        </AuthShell>
      );
    }

    return (
      <AuthShell
        title="Secure your admin account"
        description="Two-factor authentication is mandatory. Enroll a TOTP authenticator before opening the admin console."
      >
        <MfaEnrollPanel redirectTo={redirectTo} />
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title="Admin Console"
      description="Sign in to curate projects, experiences, certificates, and security activity."
    >
      <LoginForm redirectTo={redirectTo} />
    </AuthShell>
  );
}
