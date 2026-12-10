/**
 * Where to send someone after they sign in or sign up. Only a path on this
 * site is allowed, so a link like /sign-in?next=https://evil.example can't
 * bounce a fresh session to another site.
 */
export function safeNext(next: string | null | undefined, fallback = "/shelf"): string {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return fallback;
  if (next.startsWith("/sign-in") || next.startsWith("/sign-up")) return fallback;
  return next;
}
