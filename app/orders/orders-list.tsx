"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { formatCents, orderClient, type OrderJson } from "@/lib/order-client";

export const formatOrderDate = (iso: string) => new Date(iso).toLocaleDateString(undefined, { dateStyle: "long" });

export default function OrdersList() {
  const [orders, setOrders] = useState<OrderJson[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    orderClient.list().then((result) => {
      if (result.ok) setOrders(result.data.orders);
      else setError(result.error);
    });
  }, []);

  if (error)
    return (
      <p role="alert" className="error">
        {error}
      </p>
    );
  if (!orders) return <p className="muted">Loading your orders…</p>;
  if (!orders.length)
    return (
      <div className="empty">
        <p>
          <strong>No orders yet.</strong>
        </p>
        <p className="muted">Add HYL products to your cart and check out to see them here.</p>
        <Link href="/products" className="button">
          Browse the shop
        </Link>
      </div>
    );

  return (
    <ul className="shelf-grid" aria-label="Your orders">
      {orders.map((order) => {
        const count = order.items.reduce((n, i) => n + i.quantity, 0);
        return (
          <li key={order.id}>
            <Link href={`/orders/${order.id}`} className="card">
              <h3>Order #{order.id}</h3>
              <p className="muted" style={{ margin: 0 }}>
                {formatOrderDate(order.createdAt)} · {count} {count === 1 ? "item" : "items"}
              </p>
              <p style={{ marginTop: "0.5rem" }}>
                <strong>{formatCents(order.totalCents)}</strong>
              </p>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
