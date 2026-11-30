import { describe, expect, it } from "vitest";

import { foldLine, googleHolyDayUrl, massDaysCalendar } from "@/lib/liturgy/ics";
import { HOLY_DAYS } from "@/lib/liturgy/obligation";

const unfold = (ics: string) => ics.replace(/\r\n /g, "");
const count = (ics: string, line: string) => unfold(ics).split("\r\n").filter((l) => l === line).length;

describe("massDaysCalendar", () => {
  it("holds three yearly all-day events with two alarms each", () => {
    const ics = massDaysCalendar({ sundays: false });
    expect(ics.startsWith("BEGIN:VCALENDAR\r\n")).toBe(true);
    expect(ics.endsWith("END:VCALENDAR\r\n")).toBe(true);
    expect(count(ics, "BEGIN:VEVENT")).toBe(3);
    expect(count(ics, "RRULE:FREQ=YEARLY")).toBe(3);
    expect(count(ics, "BEGIN:VALARM")).toBe(6);
    for (const date of ["20260101", "20261208", "20261225"]) expect(count(ics, `DTSTART;VALUE=DATE:${date}`)).toBe(1);
    expect(count(ics, "DTEND;VALUE=DATE:20261209")).toBe(1);
  });

  it("adds a weekly event for Sundays when asked", () => {
    const ics = massDaysCalendar({ sundays: true });
    expect(count(ics, "BEGIN:VEVENT")).toBe(4);
    expect(count(ics, "RRULE:FREQ=WEEKLY;BYDAY=SU")).toBe(1);
    expect(count(ics, "DTSTART;VALUE=DATE:20260104")).toBe(1);
  });

  it("escapes text, uses CRLF only and keeps lines within 75 octets", () => {
    const ics = massDaysCalendar({ sundays: true });
    expect(unfold(ics)).toContain("SUMMARY:Mass today: Christmas\\, the Nativity of the Lord");
    expect(ics.replace(/\r\n/g, "")).not.toMatch(/[\r\n]/);
    for (const line of ics.split("\r\n")) expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75);
  });

  it("folds by octets without splitting a character", () => {
    const line = `SUMMARY:${"ñ".repeat(100)}`;
    const folded = foldLine(line);
    for (const part of folded.split("\r\n")) expect(new TextEncoder().encode(part).length).toBeLessThanOrEqual(75);
    expect(unfold(folded)).toBe(line);
  });
});

describe("googleHolyDayUrl", () => {
  it("starts a yearly event at the next occurrence", () => {
    const url = new URL(googleHolyDayUrl(HOLY_DAYS[0], "2026-11-30"));
    expect(url.searchParams.get("dates")).toBe("20270101/20270102");
    expect(url.searchParams.get("recur")).toBe("RRULE:FREQ=YEARLY");
  });
});
