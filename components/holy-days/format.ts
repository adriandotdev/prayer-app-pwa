import { dayNumber, parseIsoDate } from "@/lib/liturgy/dates";

const LONG = new Intl.DateTimeFormat("en", { weekday: "long", month: "long", day: "numeric", year: "numeric" });
const WEEKDAY = new Intl.DateTimeFormat("en", { weekday: "long" });
const MONTH = new Intl.DateTimeFormat("en", { month: "long" });
const MONTH_DAY = new Intl.DateTimeFormat("en", { month: "long", day: "numeric" });

export const longDate = (iso: string) => LONG.format(parseIsoDate(iso));
export const weekdayName = (iso: string) => WEEKDAY.format(parseIsoDate(iso));
export const monthName = (iso: string) => MONTH.format(parseIsoDate(iso));
export const monthDay = (iso: string) => MONTH_DAY.format(parseIsoDate(iso));

const numberOf = (iso: string) => {
  const date = parseIsoDate(iso);
  return dayNumber(date.getFullYear(), date.getMonth() + 1, date.getDate());
};

export const daysBetween = (fromIso: string, toIso: string) => numberOf(toIso) - numberOf(fromIso);

export function whenLabel(daysAway: number): string {
  if (daysAway === 0) return "Today";
  if (daysAway === 1) return "Tomorrow";
  return `In ${daysAway} days`;
}

/** When to go for one Mass day. The evening before counts (canon 1248 §1). */
export function whenToGo(iso: string, daysAway: number): string {
  if (daysAway === 0) return "Go to Mass today, if you did not go yesterday evening.";
  if (daysAway === 1) return "Go this evening or tomorrow.";
  const date = parseIsoDate(iso);
  const eve = new Date(date.getFullYear(), date.getMonth(), date.getDate() - 1, 12);
  return `Go on ${WEEKDAY.format(date)}, or on ${WEEKDAY.format(eve)} evening.`;
}
