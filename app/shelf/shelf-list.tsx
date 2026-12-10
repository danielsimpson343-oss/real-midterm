"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { countDue, localToday, replaceReminder } from "@/lib/replace-reminder";
import { shelfClient, type ShelfItemJson } from "@/lib/shelf-client";
import { CATEGORY_LABELS, type Category } from "@/lib/shelf-validation";
import ReplaceBadge from "./replace-badge";
import Stars from "./stars";

export default function ShelfList() {
  const [items, setItems] = useState<ShelfItemJson[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    shelfClient.list().then((result) => {
      if (result.ok) setItems(result.data.items);
      else setError(result.error);
    });
  }, []);

  if (error)
    return (
      <p role="alert" className="error" style={{ marginTop: "1.5rem" }}>
        {error}
      </p>
    );
  if (!items)
    return (
      <p className="muted" style={{ marginTop: "1.5rem" }}>
        Loading your shelf…
      </p>
    );
  if (!items.length)
    return (
      <div className="empty">
        <p>
          <strong>Your shelf is empty.</strong>
        </p>
        <p className="muted">Add the first product you use, or find one in the shop.</p>
      </div>
    );

  const today = localToday();
  const due = countDue(items, today);

  return (
    <>
      {(due.replace > 0 || due.soon > 0) && (
        <p className="reminder-summary" role="status">
          <span aria-hidden="true">↻</span>{" "}
          {[
            due.replace > 0 && `${due.replace} ${due.replace === 1 ? "product is" : "products are"} due for replacing`,
            due.soon > 0 && `${due.soon} ${due.soon === 1 ? "is" : "are"} nearly due`,
          ]
            .filter(Boolean)
            .join(", and ")}
          . Products are best used within a set time after opening.
        </p>
      )}
      <ul className="shelf-grid" aria-label="Your products">
        {items.map((item) => {
          const reminder = replaceReminder(item, today);
          return (
            <li key={item.id}>
              <Link href={`/shelf/${item.id}`} className="card">
                <h3>{item.name}</h3>
                {item.brand && (
                  <p className="muted" style={{ margin: 0 }}>
                    {item.brand}
                  </p>
                )}
                <span className="tag">{CATEGORY_LABELS[item.category as Category] ?? item.category}</span>
                {item.rating && (
                  <div style={{ marginTop: "0.5rem" }}>
                    <Stars rating={item.rating} />
                  </div>
                )}
                {reminder && (
                  <div style={{ marginTop: "0.5rem" }}>
                    <ReplaceBadge reminder={reminder} />
                  </div>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </>
  );
}
