import type { Metadata } from "next";
import Link from "next/link";
import { getOptionalUser } from "@/lib/session";
import ShelfList from "./shelf-list";

export const metadata: Metadata = { title: "My Shelf · HYL" };

export default async function ShelfPage() {
  const user = await getOptionalUser();
  return (
    <main className="page">
      <h1>{user ? `${user.name}'s shelf` : "My shelf"}</h1>
      <p className="muted">The skin and hair products you own or use. Keep notes on what works for you.</p>
      <div className="actions">
        <Link href="/shelf/new" className="button">
          + Add a product
        </Link>
        <Link href="/products" className="button secondary">
          Browse the shop
        </Link>
      </div>
      <ShelfList />
    </main>
  );
}
