import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE_NAME } from "./lib/constants";

/**
 * Lightweight Next.js 16 route guard proxy for /admin/* UI routes.
 * Note: Proxy only checks session cookie presence for fast redirects.
 * Full DB-backed authorization is always enforced by requireAdmin() inside
 * every admin Server Component, Server Action, and /api/admin/* route handler.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === "/admin/login") {
    return NextResponse.next();
  }

  const hasCookie = Boolean(request.cookies.get(SESSION_COOKIE_NAME)?.value);
  if (!hasCookie) {
    const loginUrl = new URL("/admin/login", request.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
