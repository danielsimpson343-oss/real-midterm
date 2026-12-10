"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { shelfClient, type ShelfItemJson } from "@/lib/shelf-client";
import { CATEGORIES, CATEGORY_LABELS, LIMITS, type FieldErrors, type ShelfInput } from "@/lib/shelf-validation";

export type ShelfFormValues = {
  name: string;
  brand: string;
  category: string;
  notes: string;
  rating: string;
  openedOn: string;
  productId: string;
};

export const emptyValues: ShelfFormValues = {
  name: "",
  brand: "",
  category: "",
  notes: "",
  rating: "",
  openedOn: "",
  productId: "",
};

export function valuesFromItem(item: ShelfItemJson): ShelfFormValues {
  return {
    name: item.name,
    brand: item.brand ?? "",
    category: item.category,
    notes: item.notes ?? "",
    rating: item.rating ? String(item.rating) : "",
    openedOn: item.openedOn ?? "",
    productId: item.productId ? String(item.productId) : "",
  };
}

/**
 * The add and edit form. It sends to the API, which does the real checks;
 * field messages come back from it and show under each field.
 */
export default function ShelfForm({ initial, itemId }: { initial: ShelfFormValues; itemId?: string }) {
  const router = useRouter();
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const editing = Boolean(itemId);

  const set = (field: keyof ShelfFormValues) => (event: { target: { value: string } }) =>
    setValues((v) => ({ ...v, [field]: event.target.value }));

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setErrors({});
    setFormError(null);
    const payload: Record<string, unknown> = {
      name: values.name,
      brand: values.brand,
      category: values.category,
      notes: values.notes,
      rating: values.rating,
      openedOn: values.openedOn,
    };
    if (!editing && values.productId) payload.productId = values.productId;
    const result = editing
      ? await shelfClient.update(itemId!, payload as Partial<ShelfInput>)
      : await shelfClient.create(payload as Partial<ShelfInput>);
    setPending(false);
    if (!result.ok) {
      setErrors(result.fields ?? {});
      setFormError(result.error);
      return;
    }
    router.push(`/shelf/${result.data.item.id}`);
    router.refresh();
  }

  const fieldError = (field: keyof ShelfInput) =>
    errors[field] ? (
      <span className="error" id={`${field}-error`}>
        {errors[field]}
      </span>
    ) : null;
  const describedBy = (field: keyof ShelfInput) => (errors[field] ? `${field}-error` : undefined);

  return (
    <form onSubmit={onSubmit} className="form">
      <label>
        Product name
        <input
          name="name"
          value={values.name}
          onChange={set("name")}
          required
          maxLength={LIMITS.name}
          aria-invalid={Boolean(errors.name)}
          aria-describedby={describedBy("name")}
        />
        {fieldError("name")}
      </label>
      <div className="row">
        <label>
          Brand <span className="hint">(optional)</span>
          <input
            name="brand"
            value={values.brand}
            onChange={set("brand")}
            maxLength={LIMITS.brand}
            aria-invalid={Boolean(errors.brand)}
            aria-describedby={describedBy("brand")}
          />
          {fieldError("brand")}
        </label>
        <label>
          Category
          <select
            name="category"
            value={values.category}
            onChange={set("category")}
            required
            aria-invalid={Boolean(errors.category)}
            aria-describedby={describedBy("category")}
          >
            <option value="" disabled>
              Choose one…
            </option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {CATEGORY_LABELS[c]}
              </option>
            ))}
          </select>
          {fieldError("category")}
        </label>
      </div>
      <div className="row">
        <label>
          Your rating <span className="hint">(optional)</span>
          <select
            name="rating"
            value={values.rating}
            onChange={set("rating")}
            aria-invalid={Boolean(errors.rating)}
            aria-describedby={describedBy("rating")}
          >
            <option value="">No rating</option>
            {[5, 4, 3, 2, 1].map((n) => (
              <option key={n} value={n}>
                {"★".repeat(n)} ({n} of 5)
              </option>
            ))}
          </select>
          {fieldError("rating")}
        </label>
        <label>
          Date opened <span className="hint">(optional)</span>
          <input
            name="openedOn"
            type="date"
            value={values.openedOn}
            onChange={set("openedOn")}
            aria-invalid={Boolean(errors.openedOn)}
            aria-describedby={describedBy("openedOn")}
          />
          {fieldError("openedOn")}
        </label>
      </div>
      <label>
        Notes <span className="hint">(optional: how it works for you, when to use it)</span>
        <textarea
          name="notes"
          value={values.notes}
          onChange={set("notes")}
          maxLength={LIMITS.notes}
          aria-invalid={Boolean(errors.notes)}
          aria-describedby={describedBy("notes")}
        />
        {fieldError("notes")}
      </label>
      {formError && (
        <p role="alert" className="error">
          {formError}
        </p>
      )}
      <div className="actions">
        <button type="submit" className="button" disabled={pending}>
          {pending ? "Saving…" : editing ? "Save changes" : "Add to my shelf"}
        </button>
        <Link href={editing ? `/shelf/${itemId}` : "/shelf"} className="button secondary">
          Cancel
        </Link>
      </div>
    </form>
  );
}
