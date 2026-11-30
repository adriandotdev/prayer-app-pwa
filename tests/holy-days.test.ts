import { describe, expect, it } from "vitest";

import { massDayOn, reminders, upcomingHolyDays } from "@/lib/liturgy/obligation";

const iso = (d: Date) => d.toISOString().slice(0, 10);
const YEARS = Array.from({ length: 20 }, (_, i) => 2026 + i);

describe("massDayOn", () => {
  it.each(YEARS)("requires Mass on every Sunday and on January 1, December 8 and December 25 of %i", (year) => {
    for (const d = new Date(Date.UTC(year, 0, 1)); d.getUTCFullYear() === year; d.setUTCDate(d.getUTCDate() + 1)) {
      const date = iso(d);
      const fixed = ["01-01", "12-08", "12-25"].includes(date.slice(5));
      expect(massDayOn(date) !== null, date).toBe(fixed || d.getUTCDay() === 0);
    }
  });

  it("names the three holy days", () => {
    expect(massDayOn("2026-01-01")?.id).toBe("mary-mother-of-god");
    expect(massDayOn("2026-12-08")?.id).toBe("immaculate-conception");
    expect(massDayOn("2026-12-25")?.id).toBe("christmas");
  });

  it.each([2024, 2030, 2041])("keeps the obligation on Sunday, December 8, %i and does not move it", (year) => {
    const sunday = massDayOn(`${year}-12-08`);
    expect(sunday).toMatchObject({ id: "sunday", name: "Second Sunday of Advent" });
    expect(sunday?.note).toContain("encouraged but not required");
    expect(massDayOn(`${year}-12-09`)).toBeNull();
  });

  it("keeps the holy day's name when January 1 or December 25 is a Sunday", () => {
    expect(massDayOn("2034-01-01")?.id).toBe("mary-mother-of-god");
    expect(massDayOn("2033-12-25")?.id).toBe("christmas");
  });

  it("does not count other solemnities that fall on weekdays", () => {
    for (const date of ["2026-03-19", "2026-06-29", "2026-08-15", "2026-11-02", "2026-02-18", "2026-04-03"]) {
      expect(massDayOn(date), date).toBeNull();
    }
  });
});

describe("upcomingHolyDays", () => {
  it("starts with today and rolls into the next year", () => {
    expect(upcomingHolyDays("2026-12-25", 4).map((d) => d.date)).toEqual(["2026-12-25", "2027-01-01", "2027-12-08", "2027-12-25"]);
  });
});

describe("reminders", () => {
  const dates = (today: string) => reminders(today).map((r) => [r.date, r.daysAway]);

  it("announces a holy day a week ahead", () => {
    expect(dates("2026-11-30")).toEqual([]);
    expect(dates("2026-12-01")).toEqual([["2026-12-08", 7]]);
    expect(dates("2026-12-08")).toEqual([["2026-12-08", 0]]);
  });

  it("announces Sunday only from Saturday", () => {
    expect(dates("2026-11-13")).toEqual([]);
    expect(dates("2026-11-14")).toEqual([["2026-11-15", 1]]);
    expect(dates("2026-11-15")).toEqual([["2026-11-15", 0]]);
  });

  it("lists Sunday and a coming holy day together, soonest first", () => {
    expect(dates("2026-12-06")).toEqual([["2026-12-06", 0], ["2026-12-08", 2]]);
  });

  it("looks into the next year", () => {
    expect(dates("2026-12-26")).toEqual([["2026-12-27", 1], ["2027-01-01", 6]]);
  });
});
