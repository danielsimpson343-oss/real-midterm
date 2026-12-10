import type { Metadata } from "next";
import OrdersList from "./orders-list";

export const metadata: Metadata = { title: "My Orders · HYL" };

export default function OrdersPage() {
  return (
    <main className="page" style={{ maxWidth: 760 }}>
      <h1>My orders</h1>
      <p className="muted">Everything you&apos;ve ordered, newest first. Only you can see these.</p>
      <OrdersList />
    </main>
  );
}
