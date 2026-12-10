import { reminderText, type Reminder } from "@/lib/replace-reminder";

const ICONS = { replace: "↻", soon: "◔", ok: "✓" } as const;

/** A small badge: an icon plus words, so the meaning never depends on color. */
export default function ReplaceBadge({ reminder }: { reminder: Reminder }) {
  return (
    <span className={`reminder reminder-${reminder.level}`}>
      <span aria-hidden="true">{ICONS[reminder.level]}</span> {reminderText(reminder)}
    </span>
  );
}
