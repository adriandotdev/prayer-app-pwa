import { describe, expect, it } from "vitest";

import { simbangGabi } from "@/lib/liturgy/simbang-gabi";
import { INTENTION_MAX, parseRecord } from "@/lib/simbang-gabi/store";

const openCount = (iso: string) => simbangGabi(iso).masses.filter((m) => m.open).length;

describe("simbangGabi", () => {
  it("has nine Masses from December 16 to 24", () => {
    const { masses } = simbangGabi("2026-12-16");
    expect(masses).toHaveLength(9);
    expect(masses[0].date).toBe("2026-12-16");
    expect(masses[8].date).toBe("2026-12-24");
  });

  it("is closed before December 15", () => {
    expect(simbangGabi("2026-12-14")).toMatchObject({ phase: "before", current: null });
    expect(openCount("2026-12-14")).toBe(0);
  });

  it("opens each Mass the evening before", () => {
    expect(simbangGabi("2026-12-15")).toMatchObject({ phase: "during", current: { number: 1 } });
    expect(openCount("2026-12-15")).toBe(1);
    expect(openCount("2026-12-16")).toBe(2);
  });

  it("ends on December 24 and stays markable afterwards", () => {
    expect(simbangGabi("2026-12-24")).toMatchObject({ current: { number: 9 }, daysToChristmas: 1 });
    expect(simbangGabi("2026-12-25")).toMatchObject({ phase: "after", current: null, daysToChristmas: 0 });
    expect(openCount("2026-12-31")).toBe(9);
  });

  it("starts over in the new year", () => {
    expect(simbangGabi("2027-01-01")).toMatchObject({ year: 2027, phase: "before" });
  });
});

describe("parseRecord", () => {
  const stored = JSON.stringify({ year: 2026, attended: [3, 1, 3, 12, "2"], intention: "peace" });

  it("keeps only valid Mass numbers", () => {
    expect(parseRecord(stored, 2026)).toEqual({ year: 2026, attended: [1, 3], intention: "peace" });
  });

  it("reads another year, nothing or junk as empty", () => {
    for (const raw of [stored, null, "not json", "null"]) {
      expect(parseRecord(raw, 2027)).toEqual({ year: 2027, attended: [], intention: "" });
    }
  });

  it("caps the intention", () => {
    const long = JSON.stringify({ year: 2026, intention: "a".repeat(INTENTION_MAX + 50) });
    expect(parseRecord(long, 2026).intention).toHaveLength(INTENTION_MAX);
  });
});
