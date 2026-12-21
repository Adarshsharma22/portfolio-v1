import "server-only";
import { cookies } from "next/headers";
import { SESSION_COOKIE_NAME } from "./constants";
import { connectDB } from "./db";
import { getServerEnv } from "./env";
import {
  extractClientIp,
  generateSessionToken,
  hashIdentifier,
  hashToken,
  isAllowedOrigin,
} from "./auth-crypto";
import { AdminSession, AdminUser } from "@/models";

export interface AuthenticatedAdmin {
  id: string;
  email: string;
  name: string;
  role: "admin";
  sessionId: string;
}

export function assertSameOrigin(request: Request) {
  const method = request.method.toUpperCase();
  if (method === "GET" || method === "HEAD" || method === "OPTIONS") {
    return;
  }
  const origin = request.headers.get("origin");
  const host =
    request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!isAllowedOrigin(origin, host)) {
    throw new Error("INVALID_ORIGIN");
  }
}

export function getSessionCookieOptions(expiresAt: Date) {
  const isProd = process.env.NODE_ENV === "production";
  return {
    name: SESSION_COOKIE_NAME,
    httpOnly: true,
    secure: isProd,
    sameSite: "lax" as const,
    path: "/",
    expires: expiresAt,
  };
}

export async function createAdminSession(userId: string, request?: Request) {
  await connectDB();
  const ttlDays = getServerEnv().SESSION_TTL_DAYS;
  const rawToken = generateSessionToken();
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + ttlDays * 24 * 60 * 60 * 1000);

  const userAgent = request?.headers.get("user-agent")?.slice(0, 300) ?? "";
  const ipHash = request
    ? hashIdentifier(extractClientIp(request.headers))
    : "";

  await AdminSession.create({
    userId,
    tokenHash,
    expiresAt,
    lastActiveAt: new Date(),
    userAgent,
    ipHash,
  });

  await AdminUser.findByIdAndUpdate(userId, { lastLoginAt: new Date() });

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, rawToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });

  return { expiresAt };
}

export async function getAdminSession(): Promise<AuthenticatedAdmin | null> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!rawToken) return null;

  await connectDB();
  const tokenHash = hashToken(rawToken);
  const session = await AdminSession.findOne({
    tokenHash,
    expiresAt: { $gt: new Date() },
  }).lean();

  if (!session) return null;

  const user = await AdminUser.findById(session.userId).lean();
  if (!user || user.role !== "admin") return null;

  return {
    id: String(user._id),
    email: user.email,
    name: user.name,
    role: user.role,
    sessionId: String(session._id),
  };
}

export async function requireAdmin(request?: Request): Promise<AuthenticatedAdmin> {
  if (request) {
    assertSameOrigin(request);
  }
  const session = await getAdminSession();
  if (!session) {
    throw new Error("UNAUTHORIZED");
  }
  if (session.role !== "admin") {
    throw new Error("FORBIDDEN");
  }
  return session;
}

export async function revokeCurrentSession() {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (rawToken) {
    await connectDB();
    await AdminSession.deleteOne({ tokenHash: hashToken(rawToken) });
  }

  cookieStore.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: new Date(0),
  });
}
