import { requireUser } from "@/lib/session";

/**
 * Every /orders page needs an account. The proxy already redirects visitors
 * with no session cookie; this is the real check against the database.
 */
export default async function OrdersLayout({ children }: LayoutProps<"/orders">) {
  await requireUser("/orders");
  return children;
}
