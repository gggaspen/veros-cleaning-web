// Opening hours as text: "Monday to Friday", "8 a.m. to 6 p.m.".
import type { OpeningHours, Weekday } from "../config/business";

const WEEK: readonly [Weekday, string][] = [
  ["Mo", "Monday"],
  ["Tu", "Tuesday"],
  ["We", "Wednesday"],
  ["Th", "Thursday"],
  ["Fr", "Friday"],
  ["Sa", "Saturday"],
  ["Su", "Sunday"],
];

const listFormat = new Intl.ListFormat("en-CA", { type: "conjunction" });

export function formatDays(days: readonly Weekday[]): string {
  const positions = WEEK.flatMap(([day], index) =>
    days.includes(day) ? [index] : [],
  );
  const names = positions.map((index) => WEEK[index]?.[1] ?? "");
  const first = positions[0] ?? 0;
  const isRun = positions.every((position, i) => position === first + i);
  return isRun && names.length > 2
    ? `${names[0] ?? ""} to ${names.at(-1) ?? ""}`
    : listFormat.format(names);
}

/** "08:00" -> "8 a.m.", "17:30" -> "5:30 p.m." */
export function formatTime(time: string): string {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(time);
  if (!match) throw new Error(`Not an "HH:MM" time: "${time}"`);
  const hour = Number(match[1]);
  const minutes = match[2] === "00" ? "" : `:${match[2] ?? ""}`;
  return `${String(hour % 12 || 12)}${minutes} ${hour < 12 ? "a.m." : "p.m."}`;
}

export function formatHours(
  hours: readonly OpeningHours[],
): { days: string; time: string }[] {
  return hours.map(({ days, opens, closes }) => ({
    days: formatDays(days),
    time: `${formatTime(opens)} to ${formatTime(closes)}`,
  }));
}
