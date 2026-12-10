import { describe, expect, it } from "vitest";
import { countDue, localToday, reminderText, replaceReminder, USE_WITHIN_MONTHS } from "./replace-reminder";

const item = (openedOn: string | null, category = "skin") => ({ openedOn, category });

describe("replaceReminder", () => {
  it("gives no reminder without an opened date", () => {
    expect(replaceReminder(item(null), "2026-12-10")).toBeNull();
  });

  it("gives no reminder for an opened date in the future", () => {
    expect(replaceReminder(item("2026-12-11"), "2026-12-10")).toBeNull();
  });

  it("gives no reminder for a malformed or impossible date", () => {
    expect(replaceReminder(item("2026-13-01"), "2026-12-10")).toBeNull();
    expect(replaceReminder(item("2026-02-30"), "2026-12-10")).toBeNull();
    expect(replaceReminder(item("12/10/2026"), "2026-12-10")).toBeNull();
    expect(replaceReminder(item("2026-01-01"), "not a date")).toBeNull();
  });

  it("is fresh well before the use-within date", () => {
    const r = replaceReminder(item("2026-06-10"), "2026-12-10")!;
    expect(r).toMatchObject({ level: "ok", replaceBy: "2027-06-10", monthsOpen: 6 });
  });

  it("is fresh on the day it was opened", () => {
    expect(replaceReminder(item("2026-12-10"), "2026-12-10")).toMatchObject({ level: "ok", monthsOpen: 0 });
  });

  it("turns 'soon' within 30 days of the replace-by date, and not a day earlier", () => {
    // Opened Jan 9, 2026: a 12-month product is best replaced by Jan 9, 2027.
    expect(replaceReminder(item("2026-01-09"), "2026-12-09")).toMatchObject({ level: "ok", daysLeft: 31 });
    expect(replaceReminder(item("2026-01-09"), "2026-12-10")).toMatchObject({ level: "soon", daysLeft: 30 });
    expect(replaceReminder(item("2026-01-09"), "2027-01-08")).toMatchObject({ level: "soon", daysLeft: 1 });
  });

  it("turns 'replace' on the replace-by date and after", () => {
    expect(replaceReminder(item("2025-12-10"), "2026-12-10")).toMatchObject({ level: "replace", daysLeft: 0 });
    expect(replaceReminder(item("2025-11-10"), "2026-12-10")).toMatchObject({ level: "replace", monthsOpen: 13 });
  });

  it("uses each category's own use-within time", () => {
    expect(replaceReminder(item("2026-06-01", "makeup"), "2026-12-10")!.level).toBe("replace");
    expect(replaceReminder(item("2025-01-01", "fragrance"), "2026-12-10")!.level).toBe("ok");
    expect(replaceReminder(item("2025-01-01", "fragrance"), "2026-12-10")!.replaceBy).toBe("2028-01-01");
    expect(USE_WITHIN_MONTHS.hair).toBe(12);
  });

  it("treats an unknown category like 'other'", () => {
    expect(replaceReminder(item("2026-01-15", "mystery"), "2026-12-10")!.replaceBy).toBe("2027-01-15");
  });

  it("clamps to the month's end: makeup opened Aug 31 is due Feb 28 (Feb 29 in a leap year)", () => {
    expect(replaceReminder(item("2026-08-31", "makeup"), "2026-09-01")!.replaceBy).toBe("2027-02-28");
    expect(replaceReminder(item("2027-08-31", "makeup"), "2027-09-01")!.replaceBy).toBe("2028-02-29");
  });

  it("counts whole months open, not partial ones", () => {
    expect(replaceReminder(item("2026-11-11"), "2026-12-10")!.monthsOpen).toBe(0);
    expect(replaceReminder(item("2026-11-10"), "2026-12-10")!.monthsOpen).toBe(1);
  });
});

describe("countDue", () => {
  it("counts due and nearly-due items, ignoring fresh and undated ones", () => {
    const items = [
      item("2025-01-01"), // replace
      item("2025-12-20"), // soon (10 days left)
      item("2026-11-01"), // ok
      item(null),
      item("2026-01-01", "makeup"), // replace
    ];
    expect(countDue(items, "2026-12-10")).toEqual({ replace: 2, soon: 1 });
  });

  it("is zero for an empty shelf", () => {
    expect(countDue([], "2026-12-10")).toEqual({ replace: 0, soon: 0 });
  });
});

describe("reminderText", () => {
  it("says what to do in words, not just color", () => {
    expect(reminderText(replaceReminder(item("2025-11-10"), "2026-12-10")!)).toBe(
      "Time to replace · opened 13 months ago",
    );
    expect(reminderText(replaceReminder(item("2025-12-20"), "2026-12-10")!)).toBe("Replace soon · 10 days left");
    expect(reminderText(replaceReminder(item("2025-12-11"), "2026-12-10")!)).toBe("Replace soon · 1 day left");
    expect(reminderText(replaceReminder(item("2026-11-10"), "2026-12-10")!)).toBe("Fresh · opened 1 month ago");
    expect(reminderText(replaceReminder(item("2026-12-01"), "2026-12-10")!)).toBe("Fresh · opened this month");
  });
});

describe("localToday", () => {
  it("formats the local date as YYYY-MM-DD", () => {
    expect(localToday(new Date(2026, 0, 5, 23, 59))).toBe("2026-01-05");
  });
});
