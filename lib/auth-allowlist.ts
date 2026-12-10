/**
 * The Better Auth endpoints the app actually calls. Everything else under
 * /api/auth answers 404 without reaching Better Auth, so endpoints like
 * /update-user can't be used even though the library ships them.
 * Add an entry only when the app starts calling that endpoint.
 */
export const allowedAuthRoutes = {
  GET: ["/get-session"],
  POST: ["/sign-up/email", "/sign-in/email", "/sign-out"],
} as const;

export const AUTH_PREFIX = "/api/auth";

/** Exact match on the path after /api/auth (trailing slashes ignored). Never a prefix match. */
export function isAllowedAuthPath(method: string, pathname: string): boolean {
  const list: readonly string[] | undefined = allowedAuthRoutes[method as keyof typeof allowedAuthRoutes];
  if (!list || !pathname.startsWith(`${AUTH_PREFIX}/`)) return false;
  const path = pathname.slice(AUTH_PREFIX.length).replace(/\/+$/, "");
  return list.includes(path);
}
