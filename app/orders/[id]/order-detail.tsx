"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { formatCents, orderClient, type OrderJson } from "@/lib/order-client";
import { formatOrderDate } from "../orders-list";

/** One order, from our own GET /api/orders/:id (only the owner gets it). */
export default function OrderDetail({ id, justPlaced }: { id: string; justPlaced: boolean }) {
  const [order, setOrder] = useState<OrderJson | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    orderClient.get(id).then((result) => {
      if (result.ok) setOrder(result.data.order);
      else setError(result.status === 404 ? "We couldn't find that order." : result.error);
    });
  }, [id]);

  const back = <Link href="/orders">&larr; All my orders</Link>;

  if (error)
    return (
      <>
        {back}
        <p role="alert" className="error" style={{ marginTop: "1.5rem" }}>
          {error}
        </p>
      </>
    );
  if (!order)
    return (
      <>
        {back}
        <p className="muted" style={{ marginTop: "1.5rem" }}>
          Loading…
        </p>
      </>
    );

  return (
    <>
      {back}
      {justPlaced && (
        <p className="reminder-summary" role="status">
          ✓ Thank you! Your order is placed. (This is a demo store: no payment was taken and nothing will ship.)
        </p>
      )}
      <h1 style={{ marginTop: "1rem" }}>Order #{order.id}</h1>
      <p className="muted">
        Placed {formatOrderDate(order.createdAt)} · Status: {order.status === "placed" ? "Placed" : "Cancelled"}
      </p>

      <table className="order-table">
        <caption className="visually-hidden">Products in this order</caption>
        <thead>
          <tr>
            <th scope="col">Product</th>
            <th scope="col">Price</th>
            <th scope="col">Qty</th>
            <th scope="col">Total</th>
          </tr>
        </thead>
        <tbody>
          {order.items.map((item) => (
            <tr key={item.id}>
              <td>{item.productId ? <Link href={`/products/hyl/${item.slug}`}>{item.name}</Link> : item.name}</td>
              <td>{formatCents(item.priceCents)}</td>
              <td>{item.quantity}</td>
              <td>{formatCents(item.priceCents * item.quantity)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row" colSpan={3}>
              Order total
            </th>
            <td>
              <strong>{formatCents(order.totalCents)}</strong>
            </td>
          </tr>
        </tfoot>
      </table>

      <div className="actions">
        <Link href="/products" className="button secondary">
          Keep shopping
        </Link>
        <Link href="/shelf/new" className="button secondary">
          + Add a product to my shelf
        </Link>
      </div>
    </>
  );
}
