import { getSessionCookie } from "better-auth/cookies";
import { NextResponse, type NextRequest } from "next/server";

/**
 * Sends a signed-out visitor who opens a My Shelf page to sign in, then back.
 * This only checks that a session cookie exists, so it's a convenience, not
 * the security: the shelf pages check the session on the server, and every
 * /api/shelf route checks it again and answers 401.
 */
export function proxy(request: NextRequest) {
  if (!getSessionCookie(request)) {
    const { pathname, search } = request.nextUrl;
    const signIn = new URL("/sign-in", request.url);
    signIn.searchParams.set("next", `${pathname}${search}`);
    return NextResponse.redirect(signIn);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/shelf", "/shelf/:path*"],
};
