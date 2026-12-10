import type { Metadata } from "next";
import EditShelfItem from "./edit-shelf-item";

export const metadata: Metadata = { title: "Edit product · My Shelf · HYL" };

export default async function EditShelfItemPage({ params }: PageProps<"/shelf/[id]/edit">) {
  const { id } = await params;
  return (
    <main className="page narrow" style={{ maxWidth: 640 }}>
      <h1>Edit product</h1>
      <EditShelfItem id={id} />
    </main>
  );
}
