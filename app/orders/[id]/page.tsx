import type { Metadata } from "next";
import OrderDetail from "./order-detail";

export const metadata: Metadata = { title: "Order · HYL" };

export default async function OrderPage({ params, searchParams }: PageProps<"/orders/[id]">) {
  const { id } = await params;
  const { placed } = await searchParams;
  return (
    <main className="page" style={{ maxWidth: 760 }}>
      <OrderDetail id={id} justPlaced={placed === "1"} />
    </main>
  );
}
