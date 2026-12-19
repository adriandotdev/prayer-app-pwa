"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { Parol } from "@/components/simbang-gabi/parol";
import { MASS_COUNT, simbangGabi } from "@/lib/liturgy/simbang-gabi";
import { useTodayIso } from "@/lib/liturgy/use-liturgical-day";
import { useSimbangGabiRecord } from "@/lib/simbang-gabi/store";

/** Home entry point, December 15 to 25 only. Renders nothing on the server and the rest of the year. */
export function SimbangGabiCard() {
  const today = useTodayIso();
  const season = today === null ? null : simbangGabi(today);
  const { attended } = useSimbangGabiRecord(season?.year ?? 0);
  if (!season || !(season.phase === "during" || today?.endsWith("-12-25"))) return null;

  return (
    <Link href="/simbang-gabi" className="ora-row ora-enter flex min-h-16 items-center gap-4 rounded-3xl bg-card p-3 pr-5">
      <span aria-hidden className="flex h-20 w-16 shrink-0 items-center justify-center rounded-t-[2rem] rounded-b-2xl bg-secondary text-primary dark:text-gold">
        <Parol className="h-12 w-10" />
      </span>
      <span className="min-w-0 flex-1">
        <span lang="fil" className="block text-sm font-medium text-muted-foreground">
          Simbang Gabi
        </span>
        <span className="mt-1 block text-base font-medium">
          {season.current ? `Mass ${season.current.number} of ${MASS_COUNT}` : "Merry Christmas"}
        </span>
        <span className="block text-base">
          {attended.length} of {MASS_COUNT} marked
        </span>
      </span>
      <ArrowRight aria-hidden className="size-5 shrink-0 text-primary" />
    </Link>
  );
}
