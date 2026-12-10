"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { shelfClient } from "@/lib/shelf-client";
import ShelfForm, { valuesFromItem, type ShelfFormValues } from "../../shelf-form";

export default function EditShelfItem({ id }: { id: string }) {
  const [initial, setInitial] = useState<ShelfFormValues | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    shelfClient.get(id).then((result) => {
      if (result.ok) setInitial(valuesFromItem(result.data.item));
      else setError(result.status === 404 ? "This product isn't on your shelf." : result.error);
    });
  }, [id]);

  if (error)
    return (
      <>
        <p role="alert" className="error">
          {error}
        </p>
        <Link href="/shelf">&larr; Back to my shelf</Link>
      </>
    );
  if (!initial) return <p className="muted">Loading…</p>;
  return <ShelfForm initial={initial} itemId={id} />;
}
