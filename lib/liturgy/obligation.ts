/**
 * Days of obligation (araw ng pangilin) for Catholics in the Philippines.
 *
 * Sources:
 *  - Canon 1246 §1: every Sunday.
 *  - CBCP Complementary Norms, on Canon 1246 §2: January 1, December 8 and December 25. The other
 *    universal holy days are moved to a Sunday.
 *  - Holy See note of 23 January 2025: when December 8 is a Sunday of Advent the feast moves to
 *    December 9, but the obligation to attend Mass does not move with it.
 *
 * Do not derive any of this from `liturgicalDay()`: a solemnity is not necessarily a day of obligation.
 */
import { dayNumber, fromDayNumber, parseIsoDate, toIsoDate } from "./dates";

export type HolyDayId = "mary-mother-of-god" | "immaculate-conception" | "christmas";

export interface HolyDay {
  id: HolyDayId;
  month: number;
  day: number;
  name: string;
  about: string;
}

/** In calendar order. */
export const HOLY_DAYS: readonly HolyDay[] = [
  { id: "mary-mother-of-god", month: 1, day: 1, name: "Mary, the Holy Mother of God", about: "New Year’s Day" },
  { id: "immaculate-conception", month: 12, day: 8, name: "Immaculate Conception of Mary", about: "Patroness of the Philippines" },
  { id: "christmas", month: 12, day: 25, name: "Christmas, the Nativity of the Lord", about: "Pasko" },
];

export interface MassDay {
  date: string;
  id: HolyDayId | "sunday";
  name: string;
  note?: string;
}

export const DECEMBER_8_SUNDAY_NOTE =
  "December 8 falls on a Sunday, so Mass is due that day as a Sunday of Advent. The Immaculate Conception is celebrated on Monday, December 9, when Mass is encouraged but not required.";

const REMINDER_DAYS = 7;

function dayNumberOf(iso: string): number {
  const date = parseIsoDate(iso);
  return dayNumber(date.getFullYear(), date.getMonth() + 1, date.getDate());
}

function isoOf(n: number): string {
  const { year, month, day } = fromDayNumber(n);
  return toIsoDate(new Date(year, month - 1, day, 12));
}

function massDayFor(n: number): MassDay | null {
  const { month, day, weekday } = fromDayNumber(n);
  const date = isoOf(n);
  const holy = HOLY_DAYS.find((h) => h.month === month && h.day === day);
  if (holy?.id === "immaculate-conception" && weekday === 0) {
    return { date, id: "sunday", name: "Second Sunday of Advent", note: DECEMBER_8_SUNDAY_NOTE };
  }
  if (holy) return { date, id: holy.id, name: holy.name };
  return weekday === 0 ? { date, id: "sunday", name: "Sunday Mass" } : null;
}

/** The obligation on a local `YYYY-MM-DD`, or `null` when Mass is not required that day. */
export function massDayOn(iso: string): MassDay | null {
  return massDayFor(dayNumberOf(iso));
}

/** The next `count` occurrences of January 1, December 8 and December 25, starting with today. */
export function upcomingHolyDays(fromIso: string, count: number): MassDay[] {
  const from = dayNumberOf(fromIso);
  const found: MassDay[] = [];
  for (let year = fromDayNumber(from).year; found.length < count; year++) {
    for (const holy of HOLY_DAYS) {
      const n = dayNumber(year, holy.month, holy.day);
      if (n >= from && found.length < count) found.push(massDayFor(n)!);
    }
  }
  return found;
}

export type Reminder = MassDay & { daysAway: number };

/**
 * What to remind about today: a holy day within the next week, and Sunday from Saturday on.
 * Soonest first, at most two.
 */
export function reminders(todayIso: string): Reminder[] {
  const today = dayNumberOf(todayIso);
  const found: Reminder[] = [];
  for (let daysAway = 0; daysAway <= REMINDER_DAYS && found.length < 2; daysAway++) {
    const massDay = massDayFor(today + daysAway);
    if (!massDay) continue;
    const { month, day, weekday } = fromDayNumber(today + daysAway);
    const holy = HOLY_DAYS.some((h) => h.month === month && h.day === day);
    // An ordinary Sunday is only announced today or the day before.
    if (holy || (weekday === 0 && daysAway <= 1)) found.push({ ...massDay, daysAway });
  }
  return found;
}
