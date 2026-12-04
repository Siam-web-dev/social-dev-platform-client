import { getSessionCookie } from "better-auth/cookies";
import { NextResponse } from "next/server";

const PROTECTED_PREFIXES = ["/create-event", "/manage-events", "/joined-events"];

export function proxy(request) {
  const { pathname, search } = request.nextUrl;

  const isProtected = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );

  if (!isProtected) {
    return NextResponse.next();
  }

  const sessionCookie = getSessionCookie(request);

  if (!sessionCookie) {
    const loginUrl = new URL("/login", request.url);
    const callbackUrl = `${pathname}${search || ""}`;
    loginUrl.searchParams.set("callbackUrl", callbackUrl);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/create-event",
    "/create-event/:path*",
    "/manage-events",
    "/manage-events/:path*",
    "/joined-events",
    "/joined-events/:path*",
  ],
};
