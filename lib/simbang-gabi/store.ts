"use client";

import { useMemo, useSyncExternalStore } from "react";

import { MASS_COUNT } from "@/lib/liturgy/simbang-gabi";

/** What this device keeps for one year's Simbang Gabi. It is never sent to the server. */
export type SimbangGabiRecord = { year: number; attended: number[]; intention: string };

export const INTENTION_MAX = 280;

const KEY = "ora:simbang-gabi:v1";
const listeners = new Set<() => void>();
// Holds the value when storage refuses the write, so marking and typing still work for this visit.
let unsaved: string | null = null;

const empty = (year: number): SimbangGabiRecord => ({ year, attended: [], intention: "" });

/** Anything missing, corrupt or from another year reads as an empty record. */
export function parseRecord(raw: string | null | undefined, year: number): SimbangGabiRecord {
  if (!raw) return empty(year);
  try {
    const value = JSON.parse(raw) as Partial<SimbangGabiRecord> | null;
    if (!value || value.year !== year) return empty(year);
    const attended = Array.isArray(value.attended)
      ? [...new Set(value.attended.filter((n) => Number.isInteger(n) && n >= 1 && n <= MASS_COUNT))].sort((a, b) => a - b)
      : [];
    const intention = typeof value.intention === "string" ? value.intention.slice(0, INTENTION_MAX) : "";
    return { year, attended, intention };
  } catch {
    return empty(year);
  }
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  window.addEventListener("storage", cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", cb);
  };
}

function readRaw(): string | null {
  if (unsaved !== null) return unsaved;
  try {
    return window.localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

function write(record: SimbangGabiRecord) {
  const raw = JSON.stringify(record);
  try {
    window.localStorage.setItem(KEY, raw);
    unsaved = null;
  } catch {
    unsaved = raw;
  }
  listeners.forEach((cb) => cb());
}

export function toggleAttended(year: number, mass: number) {
  const record = parseRecord(readRaw(), year);
  const attended = record.attended.includes(mass) ? record.attended.filter((n) => n !== mass) : [...record.attended, mass];
  write({ ...record, attended });
}

export function saveIntention(year: number, intention: string) {
  write({ ...parseRecord(readRaw(), year), intention: intention.slice(0, INTENTION_MAX) });
}

export function clearSimbangGabi() {
  unsaved = null;
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
  listeners.forEach((cb) => cb());
}

/** The record for `year`, or an empty one on the server and during hydration. */
export function useSimbangGabiRecord(year: number): SimbangGabiRecord {
  const raw = useSyncExternalStore(subscribe, readRaw, () => null);
  return useMemo(() => parseRecord(raw, year), [raw, year]);
}
