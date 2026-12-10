import type { Category } from "./shelf-validation";

/**
 * "Time to replace" reminders for shelf items. Most products are meant to be
 * used within a set time after opening (the open-jar symbol on the pack).
 * These are common rule-of-thumb defaults per category, not a promise about
 * any one product.
 */
export const USE_WITHIN_MONTHS: Record<Category, number> = {
  skin: 12,
  hair: 12,
  body: 12,
  makeup: 6,
  fragrance: 36,
  other: 12,
};

/** How close to its replace-by date an item is "soon". */
export const SOON_DAYS = 30;

export type ReminderLevel = "ok" | "soon" | "replace";

export type Reminder = {
  level: ReminderLevel;
  /** ISO date (YYYY-MM-DD) the product is best replaced by. */
  replaceBy: string;
  /** Whole months since it was opened. */
  monthsOpen: number;
  /** Days until replaceBy; negative once it has passed. */
  daysLeft: number;
};

const ISO = /^(\d{4})-(\d{2})-(\d{2})$/;
const DAY_MS = 24 * 60 * 60 * 1000;

function parse(iso: string): Date | null {
  const m = ISO.exec(iso);
  if (!m) return null;
  const date = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return date.toISOString().slice(0, 10) === iso ? date : null;
}

/** Adds months, keeping the day but clamping to the month's end (Jan 31 + 1 month = Feb 28 or 29). */
function addMonths(date: Date, months: number): Date {
  const y = date.getUTCFullYear();
  const m = date.getUTCMonth() + months;
  const lastDay = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  return new Date(Date.UTC(y, m, Math.min(date.getUTCDate(), lastDay)));
}

function wholeMonthsBetween(from: Date, to: Date): number {
  let months = (to.getUTCFullYear() - from.getUTCFullYear()) * 12 + (to.getUTCMonth() - from.getUTCMonth());
  if (addMonths(from, months) > to) months -= 1;
  return Math.max(0, months);
}

/** Today's date in the user's own time zone, as YYYY-MM-DD. */
export function localToday(now = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/**
 * The reminder for one item, or null when there's nothing to say: no opened
 * date, an unreadable date, or an opened date in the future.
 */
export function replaceReminder(item: { openedOn: string | null; category: string }, today: string): Reminder | null {
  if (!item.openedOn) return null;
  const opened = parse(item.openedOn);
  const now = parse(today);
  if (!opened || !now || opened > now) return null;

  const months = USE_WITHIN_MONTHS[item.category as Category] ?? USE_WITHIN_MONTHS.other;
  const replaceBy = addMonths(opened, months);
  const daysLeft = Math.round((replaceBy.getTime() - now.getTime()) / DAY_MS);
  const level: ReminderLevel = daysLeft <= 0 ? "replace" : daysLeft <= SOON_DAYS ? "soon" : "ok";

  return {
    level,
    replaceBy: replaceBy.toISOString().slice(0, 10),
    monthsOpen: wholeMonthsBetween(opened, now),
    daysLeft,
  };
}

/** How many items are due ("replace") or nearly due ("soon"). */
export function countDue(items: { openedOn: string | null; category: string }[], today: string) {
  let replace = 0;
  let soon = 0;
  for (const item of items) {
    const level = replaceReminder(item, today)?.level;
    if (level === "replace") replace += 1;
    else if (level === "soon") soon += 1;
  }
  return { replace, soon };
}

/** Short text for a reminder badge. Never relies on color alone. */
export function reminderText(r: Reminder): string {
  const opened = r.monthsOpen === 1 ? "1 month ago" : `${r.monthsOpen} months ago`;
  if (r.level === "replace") return `Time to replace · opened ${opened}`;
  if (r.level === "soon")
    return r.daysLeft === 1 ? "Replace soon · 1 day left" : `Replace soon · ${r.daysLeft} days left`;
  return `Fresh · opened ${r.monthsOpen === 0 ? "this month" : opened}`;
}
