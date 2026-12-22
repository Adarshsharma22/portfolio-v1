import {
  extractClientIp,
  hashIdentifier,
  verifyPassword,
  verifyPasswordConstantTime,
} from "@/lib/auth-crypto";
import { checkRateLimit, resetRateLimitKey } from "@/lib/rate-limit";

export const LOGIN_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
export const LOGIN_IP_LIMIT = 10;
export const LOGIN_EMAIL_LIMIT = 5;

// Identical error message regardless of whether email exists or password is wrong
export const INVALID_CREDENTIALS_MESSAGE = "Invalid email or password";

export interface AuthUserRecord {
  id: string;
  email: string;
  name: string;
  role: "admin";
  passwordHash: string;
}

export interface AuthSessionRecord {
  id: string;
  userId: string;
  tokenHash: string;
  expiresAt: Date;
}

export interface AuthVerificationResult {
  ok: true;
  user: Omit<AuthUserRecord, "passwordHash">;
}

export interface AuthVerificationFailure {
  ok: false;
  reason: "rate_limited" | "invalid_credentials";
  retryAfterSeconds?: number;
  message: string;
}

export async function verifyAdminCredentials(params: {
  email: string;
  password: string;
  clientIp: string;
  findUserByEmail: (email: string) => Promise<AuthUserRecord | null>;
}): Promise<AuthVerificationResult | AuthVerificationFailure> {
  const ipKey = `login:ip:${hashIdentifier(params.clientIp)}`;
  const emailKey = `login:email:${hashIdentifier(params.email)}`;

  const ipRate = checkRateLimit(ipKey, {
    limit: LOGIN_IP_LIMIT,
    windowMs: LOGIN_WINDOW_MS,
  });
  if (!ipRate.allowed) {
    return {
      ok: false,
      reason: "rate_limited",
      retryAfterSeconds: ipRate.retryAfterSeconds,
      message: "Too many login attempts. Please try again later.",
    };
  }

  const emailRate = checkRateLimit(emailKey, {
    limit: LOGIN_EMAIL_LIMIT,
    windowMs: LOGIN_WINDOW_MS,
  });
  if (!emailRate.allowed) {
    return {
      ok: false,
      reason: "rate_limited",
      retryAfterSeconds: emailRate.retryAfterSeconds,
      message: "Too many login attempts. Please try again later.",
    };
  }

  const user = await params.findUserByEmail(params.email);
  if (!user || user.role !== "admin") {
    await verifyPasswordConstantTime(params.password);
    return {
      ok: false,
      reason: "invalid_credentials",
      message: INVALID_CREDENTIALS_MESSAGE,
    };
  }

  const passwordValid = await verifyPassword(params.password, user.passwordHash);
  if (!passwordValid) {
    return {
      ok: false,
      reason: "invalid_credentials",
      message: INVALID_CREDENTIALS_MESSAGE,
    };
  }

  // Clear per-account rate limit after successful sign-in
  resetRateLimitKey(emailKey);

  return {
    ok: true,
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    },
  };
}

export function getLoginClientIp(request: Request): string {
  return extractClientIp(request.headers);
}
