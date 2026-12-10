"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { localToday, replaceReminder, USE_WITHIN_MONTHS } from "@/lib/replace-reminder";
import { shelfClient, type ShelfItemJson } from "@/lib/shelf-client";
import { CATEGORY_LABELS, type Category } from "@/lib/shelf-validation";
import ReplaceBadge from "../replace-badge";
import Stars from "../stars";

function formatDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString(undefined, {
    dateStyle: "long",
    timeZone: "UTC",
  });
}

export default function ShelfDetail({ id }: { id: string }) {
  const router = useRouter();
  const [item, setItem] = useState<ShelfItemJson | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    shelfClient.get(id).then((result) => {
      if (result.ok) setItem(result.data.item);
      else setError(result.status === 404 ? "This product isn't on your shelf." : result.error);
    });
  }, [id]);

  async function onDelete() {
    if (!item || !window.confirm(`Remove "${item.name}" from your shelf? This can't be undone.`)) return;
    setDeleting(true);
    const result = await shelfClient.remove(id);
    if (!result.ok) {
      setDeleting(false);
      setError(result.error);
      return;
    }
    router.push("/shelf");
    router.refresh();
  }

  const back = <Link href="/shelf">&larr; Back to my shelf</Link>;

  if (error)
    return (
      <>
        {back}
        <p role="alert" className="error" style={{ marginTop: "1.5rem" }}>
          {error}
        </p>
      </>
    );
  if (!item)
    return (
      <>
        {back}
        <p className="muted" style={{ marginTop: "1.5rem" }}>
          Loading…
        </p>
      </>
    );

  const reminder = replaceReminder(item, localToday());

  return (
    <>
      {back}
      <h1 style={{ marginTop: "1rem" }}>{item.name}</h1>
      {item.brand && <p className="muted">{item.brand}</p>}
      <dl className="details">
        <dt>Category</dt>
        <dd>{CATEGORY_LABELS[item.category as Category] ?? item.category}</dd>
        <dt>Your rating</dt>
        <dd>{item.rating ? <Stars rating={item.rating} /> : "Not rated"}</dd>
        <dt>Date opened</dt>
        <dd>{item.openedOn ? formatDate(item.openedOn) : "Not set"}</dd>
        <dt>Best replaced by</dt>
        <dd>
          {reminder ? (
            <>
              {formatDate(reminder.replaceBy)}{" "}
              <span className="muted" style={{ fontSize: "0.85rem" }}>
                ({USE_WITHIN_MONTHS[item.category as Category] ?? USE_WITHIN_MONTHS.other} months after opening)
              </span>
              <div style={{ marginTop: "0.35rem" }}>
                <ReplaceBadge reminder={reminder} />
              </div>
            </>
          ) : (
            <span className="muted">Add the date you opened it to get a reminder.</span>
          )}
        </dd>
        {item.productId && (
          <>
            <dt>In the shop</dt>
            <dd>
              <Link href={`/products/${item.productId}`}>View product</Link>
            </dd>
          </>
        )}
      </dl>
      <h2>Notes</h2>
      <p style={{ whiteSpace: "pre-wrap", lineHeight: 1.6 }}>
        {item.notes || <span className="muted">No notes yet.</span>}
      </p>
      <div className="actions">
        <Link href={`/shelf/${item.id}/edit`} className="button">
          Edit
        </Link>
        <button type="button" className="button danger" onClick={onDelete} disabled={deleting}>
          {deleting ? "Removing…" : "Delete"}
        </button>
      </div>
    </>
  );
}
