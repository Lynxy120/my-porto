import { createHmac } from "node:crypto";
import type { IAuditRepository } from "@/repositories/audit.repository";

export const LOGIN_ATTEMPT_LIMIT = 5;
export const LOGIN_WINDOW_MINUTES = 15;

export interface LoginRateLimitResult {
  allowed: boolean;
  remaining: number;
  ipHash: string;
  retryAfterMinutes: number;
}

export interface HeaderLike {
  get(name: string): string | null;
}

export function resolveClientIp(headers: HeaderLike): string {
  const forwardedFor = headers.get("x-forwarded-for");

  if (forwardedFor) {
    const firstAddress = forwardedFor.split(",")[0]?.trim();
    if (firstAddress) {
      return firstAddress;
    }
  }

  return (
    headers.get("x-real-ip") ??
    headers.get("cf-connecting-ip") ??
    "unknown"
  );
}

export function hashIpAddress(ipAddress: string): string {
  const salt = process.env.AUDIT_HASH_SALT ?? "local-development-audit-salt";

  return createHmac("sha256", salt).update(ipAddress).digest("hex");
}

export class RateLimitService {
  constructor(private readonly auditRepository: IAuditRepository) {}

  async evaluateLogin(ipAddress: string): Promise<LoginRateLimitResult> {
    const ipHash = hashIpAddress(ipAddress);
    const failures = await this.auditRepository.countRecentLoginFailures(
      ipHash,
      LOGIN_WINDOW_MINUTES,
    );
    const remaining = Math.max(LOGIN_ATTEMPT_LIMIT - failures, 0);

    return {
      allowed: failures < LOGIN_ATTEMPT_LIMIT,
      remaining,
      ipHash,
      retryAfterMinutes: LOGIN_WINDOW_MINUTES,
    };
  }
}

export const AI_TRANSLATION_LIMIT = 12;
export const AI_TRANSLATION_WINDOW_MS = 60_000;

export interface SlidingWindowDecision {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

/**
 * In-process sliding window limiter for expensive external calls (Gemini).
 * Keyed by the authenticated admin user id so a single session cannot drain
 * the free-tier API quota. Each server instance keeps its own window, which is
 * enough backpressure for a single-admin CMS.
 */
export class SlidingWindowRateLimiter {
  private readonly timestamps = new Map<string, number[]>();

  constructor(
    private readonly limit: number = AI_TRANSLATION_LIMIT,
    private readonly windowMs: number = AI_TRANSLATION_WINDOW_MS,
  ) {}

  evaluate(key: string, now: number = Date.now()): SlidingWindowDecision {
    const windowStart = now - this.windowMs;
    const recent = (this.timestamps.get(key) ?? []).filter(
      (timestamp) => timestamp > windowStart,
    );

    if (recent.length >= this.limit) {
      const oldest = recent[0];
      const retryAfterSeconds = Math.max(
        1,
        Math.ceil((oldest + this.windowMs - now) / 1000),
      );
      this.timestamps.set(key, recent);
      return { allowed: false, remaining: 0, retryAfterSeconds };
    }

    recent.push(now);
    this.timestamps.set(key, recent);

    return {
      allowed: true,
      remaining: Math.max(this.limit - recent.length, 0),
      retryAfterSeconds: 0,
    };
  }

  reset(key?: string): void {
    if (key) {
      this.timestamps.delete(key);
      return;
    }

    this.timestamps.clear();
  }
}

export const aiTranslationRateLimiter = new SlidingWindowRateLimiter();
