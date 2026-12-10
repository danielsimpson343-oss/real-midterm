import type { Metadata } from "next";
import ShelfDetail from "./shelf-detail";

export const metadata: Metadata = { title: "Product · My Shelf · HYL" };

export default async function ShelfItemPage({ params }: PageProps<"/shelf/[id]">) {
  const { id } = await params;
  return (
    <main className="page" style={{ maxWidth: 720 }}>
      <ShelfDetail id={id} />
    </main>
  );
}
