import { getSessionCookie } from "better-auth/cookies";
import { NextResponse, type NextRequest } from "next/server";

/**
 * Sends a signed-out visitor who opens a My Shelf or My Orders page to sign in, then back.
 * This only checks that a session cookie exists, so it's a convenience, not
 * the security: those pages check the session on the server, and every
 * /api/shelf and /api/orders route checks it again and answers 401.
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
  matcher: ["/shelf", "/shelf/:path*", "/orders", "/orders/:path*"],
};
