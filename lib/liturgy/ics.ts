/** Calendar exports for the days of obligation: an iCalendar file (RFC 5545) and Google Calendar links. */
import { HOLY_DAYS, upcomingHolyDays, type HolyDay } from "./obligation";

/** The recurrences start here. All three dates require Mass every year, so the events never expire. */
const START_YEAR = 2026;
const FIRST_SUNDAY = { start: "20260104", end: "20260105" };
const STAMP = "20260101T000000Z";

const pad = (n: number) => String(n).padStart(2, "0");

/** `YYYYMMDD` for a date and for the day after it (all-day events end exclusively). */
function allDay(year: number, month: number, day: number) {
  const format = (d: Date) => `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}`;
  return { start: format(new Date(Date.UTC(year, month - 1, day))), end: format(new Date(Date.UTC(year, month - 1, day + 1))) };
}

const escapeText = (text: string) => text.replace(/\\/g, "\\\\").replace(/;/g, "\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");

/** Content lines are limited to 75 octets; continuations begin with a space. */
export function foldLine(line: string): string {
  const encoder = new TextEncoder();
  const parts: string[] = [];
  let part = "";
  let size = 0;
  for (const char of line) {
    const bytes = encoder.encode(char).length;
    if (size + bytes > 75) {
      parts.push(part);
      part = " ";
      size = 1;
    }
    part += char;
    size += bytes;
  }
  parts.push(part);
  return parts.join("\r\n");
}

const holyDayTitle = (holy: HolyDay) => `Mass today: ${holy.name}`;

function holyDayDetails(holy: HolyDay): string {
  const base = "Araw ng Pangilin: a day of obligation in the Philippines. Mass on this day or the evening before counts.";
  return holy.id === "immaculate-conception"
    ? `${base} When December 8 is a Sunday, Mass is due as a Sunday of Advent and the feast moves to December 9.`
    : base;
}

function event(uid: string, dates: { start: string; end: string }, rule: string, title: string, details: string): string[] {
  const alarm = (trigger: string, text: string) => [
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    `TRIGGER:${trigger}`,
    `DESCRIPTION:${escapeText(text)}`,
    "END:VALARM",
  ];
  return [
    "BEGIN:VEVENT",
    `UID:${uid}@ora`,
    `DTSTAMP:${STAMP}`,
    `DTSTART;VALUE=DATE:${dates.start}`,
    `DTEND;VALUE=DATE:${dates.end}`,
    `RRULE:${rule}`,
    `SUMMARY:${escapeText(title)}`,
    `DESCRIPTION:${escapeText(details)}`,
    "TRANSP:TRANSPARENT",
    // Relative to midnight at the start of the day: 6 PM the evening before, and 7 AM that morning.
    ...alarm("-PT6H", `Tomorrow: ${title.replace("Mass today: ", "Mass, ")}`),
    ...alarm("PT7H", title),
    "END:VEVENT",
  ];
}

export function massDaysCalendar({ sundays }: { sundays: boolean }): string {
  const events = HOLY_DAYS.flatMap((holy) =>
    event(`mass-${holy.id}`, allDay(START_YEAR, holy.month, holy.day), "FREQ=YEARLY", holyDayTitle(holy), holyDayDetails(holy)),
  );
  if (sundays) {
    events.push(
      ...event("mass-sunday", FIRST_SUNDAY, "FREQ=WEEKLY;BYDAY=SU", "Mass today: Sunday", "Sunday is a day of obligation. Mass today or on Saturday evening counts."),
    );
  }
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Ora//Mass days//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    ...events,
    "END:VCALENDAR",
  ];
  return `${lines.map(foldLine).join("\r\n")}\r\n`;
}

function googleUrl(title: string, details: string, dates: { start: string; end: string }, rule: string): string {
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: title,
    details,
    dates: `${dates.start}/${dates.end}`,
    recur: `RRULE:${rule}`,
  });
  return `https://calendar.google.com/calendar/render?${params}`;
}

/** A pre-filled yearly event, starting at the holy day's next occurrence. */
export function googleHolyDayUrl(holy: HolyDay, todayIso: string): string {
  const next = upcomingHolyDays(todayIso, HOLY_DAYS.length).find((d) => d.date.endsWith(`-${pad(holy.month)}-${pad(holy.day)}`))!;
  const year = Number(next.date.slice(0, 4));
  return googleUrl(holyDayTitle(holy), holyDayDetails(holy), allDay(year, holy.month, holy.day), "FREQ=YEARLY");
}

export function googleSundayUrl(): string {
  return googleUrl("Mass today: Sunday", "Sunday is a day of obligation.", FIRST_SUNDAY, "FREQ=WEEKLY;BYDAY=SU");
}
