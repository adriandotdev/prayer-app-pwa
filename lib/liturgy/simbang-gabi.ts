/**
 * Simbang Gabi: nine Masses from December 16 to 24. It is a devotion, not an obligation. Many parishes
 * also celebrate each one the evening before, so a Mass can be marked from the previous day.
 */
import { dayNumber, fromDayNumber } from "./dates";

export const MASS_COUNT = 9;

export type SimbangGabiMass = {
  /** 1 to 9. */
  number: number;
  /** Local `YYYY-MM-DD` of the dawn Mass. */
  date: string;
  /** Whether it can be marked yet: from the evening-before day onwards. */
  open: boolean;
};

export type SimbangGabi = {
  year: number;
  /** `before`: January 1 to December 14. `during`: December 15 to 24. `after`: December 25 to 31. */
  phase: "before" | "during" | "after";
  masses: SimbangGabiMass[];
  /** Today's Mass (the first one on December 15), or `null` outside the season. */
  current: SimbangGabiMass | null;
  daysToChristmas: number;
};

const pad = (n: number) => String(n).padStart(2, "0");

const isoOf = (n: number) => {
  const { year, month, day } = fromDayNumber(n);
  return `${year}-${pad(month)}-${pad(day)}`;
};

/** `todayIso` is a local `YYYY-MM-DD`. */
export function simbangGabi(todayIso: string): SimbangGabi {
  const [year, month, day] = todayIso.split("-").map(Number);
  const today = dayNumber(year, month, day);
  const first = dayNumber(year, 12, 16);
  const christmas = dayNumber(year, 12, 25);

  const masses = Array.from({ length: MASS_COUNT }, (_, i) => ({
    number: i + 1,
    date: isoOf(first + i),
    open: today >= first + i - 1,
  }));
  const phase = today >= christmas ? "after" : today >= first - 1 ? "during" : "before";

  return {
    year,
    phase,
    masses,
    current: phase === "during" ? masses[Math.max(0, today - first)] : null,
    daysToChristmas: Math.max(0, christmas - today),
  };
}
