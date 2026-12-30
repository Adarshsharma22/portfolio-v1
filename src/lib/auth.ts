import "server-only";
import { cache } from "react";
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
  expiresAt: string;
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

export function buildSessionCookieAttributes(expiresAt: Date) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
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

  const [session] = await Promise.all([
    AdminSession.create({
      userId,
      tokenHash,
      expiresAt,
      lastActiveAt: new Date(),
      userAgent,
      ipHash,
    }),
    AdminUser.findByIdAndUpdate(userId, { lastLoginAt: new Date() }),
  ]);

  const cookieStore = await cookies();
  cookieStore.set(
    SESSION_COOKIE_NAME,
    rawToken,
    buildSessionCookieAttributes(expiresAt)
  );

  return { sessionId: String(session._id), expiresAt };
}

interface SessionLookupRow {
  _id: unknown;
  expiresAt: Date | string;
  user: {
    _id: unknown;
    email: string;
    name: string;
    role: string;
  };
}

// Single MongoDB round-trip ($lookup) + React request-level cache() so
// repeated server checks within one render share the same lookup.
export const getAdminSession = cache(
  async (): Promise<AuthenticatedAdmin | null> => {
    const cookieStore = await cookies();
    const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!rawToken) return null;

    await connectDB();
    const tokenHash = hashToken(rawToken);
    const now = new Date();

    const rows = await AdminSession.aggregate<SessionLookupRow>([
      {
        $match: {
          tokenHash,
          expiresAt: { $gt: now },
        },
      },
      { $limit: 1 },
      {
        $lookup: {
          from: AdminUser.collection.name,
          localField: "userId",
          foreignField: "_id",
          pipeline: [
            { $match: { role: "admin" } },
            { $project: { email: 1, name: 1, role: 1 } },
          ],
          as: "user",
        },
      },
      { $unwind: "$user" },
      {
        $project: {
          expiresAt: 1,
          user: 1,
        },
      },
    ]);

    const row = rows[0];
    if (!row?.user || row.user.role !== "admin") return null;

    return {
      id: String(row.user._id),
      email: row.user.email,
      name: row.user.name,
      role: "admin",
      sessionId: String(row._id),
      expiresAt: new Date(row.expiresAt).toISOString(),
    };
  }
);

export async function requireAdmin(
  request?: Request
): Promise<AuthenticatedAdmin> {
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

  cookieStore.set(SESSION_COOKIE_NAME, "", buildSessionCookieAttributes(new Date(0)));
}
