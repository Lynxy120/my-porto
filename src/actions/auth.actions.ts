"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { AuditRepository } from "@/repositories/audit.repository";
import {
  RateLimitService,
  resolveClientIp,
} from "@/services/rate-limit.service";
import { loginSchema, mfaVerifySchema } from "@/validators/auth.validator";
import { errorResponse, successResponse } from "@/types/common";
import type { ActionResponse } from "@/types/common";

export interface LoginActionData {
  requiresMfa: boolean;
  hasVerifiedFactor: boolean;
  redirectTo: string;
}

export interface MfaVerificationData {
  redirectTo: string;
}

export interface TotpEnrollmentData {
  factorId: string;
  qrCode: string;
  secret: string;
  uri: string;
}

export type LoginActionState = ActionResponse<LoginActionData>;
export type MfaActionState = ActionResponse<MfaVerificationData>;
export type EnrollActionState = ActionResponse<TotpEnrollmentData>;

const DEFAULT_REDIRECT = "/admin";

function normalizeRedirect(value: FormDataEntryValue | null): string {
  const candidate = typeof value === "string" ? value : "";

  if (
    candidate.startsWith("/") &&
    !candidate.startsWith("//") &&
    !candidate.startsWith("/login")
  ) {
    return candidate;
  }

  return DEFAULT_REDIRECT;
}

export async function loginAction(
  _previousState: LoginActionState | null,
  formData: FormData,
): Promise<LoginActionState> {
  const parsed = loginSchema.safeParse({
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
    redirectTo: String(formData.get("redirectTo") ?? ""),
  });

  if (!parsed.success) {
    return errorResponse(
      parsed.error.issues[0]?.message ?? "Invalid email or password.",
    );
  }

  const redirectTo = normalizeRedirect(formData.get("redirectTo"));
  const requestHeaders = await headers();
  const ipAddress = resolveClientIp(requestHeaders);
  const userAgent = requestHeaders.get("user-agent") ?? "unknown";

  const supabase = await createClient();
  const auditRepository = new AuditRepository(supabase);
  const rateLimitService = new RateLimitService(auditRepository);
  const rateLimit = await rateLimitService.evaluateLogin(ipAddress);

  if (!rateLimit.allowed) {
    return errorResponse(
      `Too many login attempts. Try again in ${rateLimit.retryAfterMinutes} minutes.`,
    );
  }

  const { data: signInData, error: signInError } =
    await supabase.auth.signInWithPassword({
      email: parsed.data.email,
      password: parsed.data.password,
    });

  if (signInError || !signInData.user) {
    await auditRepository.recordAuthEvent("LOGIN_FAILED", {
      ip_hash: rateLimit.ipHash,
      email: parsed.data.email,
      user_agent: userAgent,
      reason: signInError?.message ?? "Unknown authentication failure",
      stage: "password",
    });

    return errorResponse("Invalid email or password.");
  }

  const { data: assurance } =
    await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  const requiresMfa = assurance?.currentLevel !== "aal2";
  const hasVerifiedFactor = assurance?.nextLevel === "aal2";

  await auditRepository.recordAuthEvent("LOGIN_SUCCESS", {
    ip_hash: rateLimit.ipHash,
    user_id: signInData.user.id,
    email: signInData.user.email ?? parsed.data.email,
    user_agent: userAgent,
    assurance_level: assurance?.currentLevel ?? "aal1",
  });

  return successResponse({
    requiresMfa,
    hasVerifiedFactor,
    redirectTo,
  });
}

export async function verifyTotpAction(
  _previousState: MfaActionState | null,
  formData: FormData,
): Promise<MfaActionState> {
  const parsed = mfaVerifySchema.safeParse({
    factorId: String(formData.get("factorId") ?? ""),
    code: String(formData.get("code") ?? ""),
    redirectTo: String(formData.get("redirectTo") ?? ""),
  });

  if (!parsed.success) {
    return errorResponse(
      parsed.error.issues[0]?.message ?? "Invalid verification code.",
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return errorResponse("Your session expired. Sign in again.");
  }

  const requestHeaders = await headers();
  const ipAddress = resolveClientIp(requestHeaders);
  const userAgent = requestHeaders.get("user-agent") ?? "unknown";
  const auditRepository = new AuditRepository(supabase);
  const rateLimitService = new RateLimitService(auditRepository);
  const rateLimit = await rateLimitService.evaluateLogin(ipAddress);

  if (!rateLimit.allowed) {
    return errorResponse(
      `Too many attempts. Try again in ${rateLimit.retryAfterMinutes} minutes.`,
    );
  }

  const ipHash = rateLimit.ipHash;

  const { data: verification, error: verificationError } =
    await supabase.auth.mfa.challengeAndVerify({
      factorId: parsed.data.factorId,
      code: parsed.data.code,
    });

  if (verificationError || !verification) {
    await auditRepository.recordAuthEvent("LOGIN_FAILED", {
      ip_hash: ipHash,
      user_id: user.id,
      user_agent: userAgent,
      reason: verificationError?.message ?? "Invalid TOTP code",
      stage: "mfa",
    });

    return errorResponse("Invalid or expired verification code.");
  }

  await auditRepository.recordAuthEvent("MFA_VERIFIED", {
    ip_hash: ipHash,
    user_id: user.id,
    factor_id: parsed.data.factorId,
    user_agent: userAgent,
    assurance_level: "aal2",
  });

  revalidatePath("/admin");

  return successResponse({
    redirectTo: normalizeRedirect(formData.get("redirectTo")),
  });
}

export async function enrollTotpAction(): Promise<EnrollActionState> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return errorResponse("Your session expired. Sign in again.");
  }

  const { data: factors } = await supabase.auth.mfa.listFactors();
  const unverifiedFactors = (factors?.all ?? []).filter(
    (factor) => factor.factor_type === "totp" && factor.status === "unverified",
  );

  for (const factor of unverifiedFactors) {
    await supabase.auth.mfa.unenroll({ factorId: factor.id });
  }

  const { data, error } = await supabase.auth.mfa.enroll({
    factorType: "totp",
    friendlyName: "Portfolio Admin",
  });

  if (error || !data || data.type !== "totp") {
    return errorResponse(
      error?.message ?? "Unable to start two-factor enrollment.",
    );
  }

  return successResponse({
    factorId: data.id,
    qrCode: data.totp.qr_code,
    secret: data.totp.secret,
    uri: data.totp.uri,
  });
}

export async function logoutAction(): Promise<ActionResponse<null>> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");

  return successResponse(null);
}
