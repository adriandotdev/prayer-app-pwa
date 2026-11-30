"use client";

import { DateLeaf } from "@/components/holy-days/date-leaf";
import { longDate } from "@/components/holy-days/format";
import { Skeleton } from "@/components/ui/skeleton";
import { upcomingHolyDays } from "@/lib/liturgy/obligation";
import { useTodayIso } from "@/lib/liturgy/use-liturgical-day";

/** The five holy days after the next one. Client-only, so the precached page never shows stale dates. */
export function UpcomingHolyDays() {
  const today = useTodayIso();

  return (
    <section aria-labelledby="upcoming-title" aria-busy={today === null} className="min-h-[34rem]">
      <h2 id="upcoming-title" className="font-heading text-4xl">
        After that
      </h2>
      {today === null ? (
        <div className="mt-5 space-y-3">
          {Array.from({ length: 5 }, (_, i) => (
            <Skeleton key={i} className="h-24 w-full rounded-3xl" />
          ))}
        </div>
      ) : (
        <ol className="mt-5 space-y-3">
          {upcomingHolyDays(today, 6)
            .slice(1)
            .map((day) => (
              <li key={day.date} className="flex items-center gap-4 rounded-3xl bg-card p-3 pr-5">
                <DateLeaf iso={day.date} />
                <div className="min-w-0 py-1">
                  <p className="font-heading text-2xl leading-tight font-semibold">{day.name}</p>
                  <p className="mt-1 text-base">
                    <time dateTime={day.date}>{longDate(day.date)}</time>
                  </p>
                  {day.note && <p className="mt-2 text-sm text-muted-foreground">{day.note}</p>}
                </div>
              </li>
            ))}
        </ol>
      )}
    </section>
  );
}
