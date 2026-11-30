"use client";

import { appButtonClasses } from "@/components/app-button";
import { daysBetween, monthName, weekdayName, whenLabel, whenToGo } from "@/components/holy-days/format";
import { Skeleton } from "@/components/ui/skeleton";
import { parseIsoDate } from "@/lib/liturgy/dates";
import { upcomingHolyDays } from "@/lib/liturgy/obligation";
import { useTodayIso } from "@/lib/liturgy/use-liturgical-day";

/** The page's answer, set large in the chapel arch. Client-only, so the precached page never shows a stale date. */
export function NextHolyDay() {
  const today = useTodayIso();
  const day = today === null ? null : upcomingHolyDays(today, 1)[0];
  const daysAway = today === null || !day ? 0 : daysBetween(today, day.date);

  return (
    <section
      aria-labelledby="next-title"
      aria-busy={day === null}
      className="ora-arch flex min-h-[30rem] flex-col items-center rounded-b-[1.75rem] bg-primary px-6 pt-16 pb-8 text-center text-primary-foreground lg:pt-20 dark:bg-secondary dark:text-secondary-foreground"
    >
      <h2 id="next-title" className="font-sans text-base font-medium tracking-normal">
        Next holy day
      </h2>
      {day ? (
        <div className="ora-fade flex w-full flex-1 flex-col items-center">
          <p className="mt-3">
            <time dateTime={day.date} className="flex flex-col items-center font-heading">
              <span className="text-[9rem] leading-[0.85] font-medium tabular-nums lining-nums dark:text-gold">
                {parseIsoDate(day.date).getDate()}
              </span>{" "}
              <span className="mt-1 text-4xl leading-none">{monthName(day.date)}</span>
            </time>
          </p>
          <p className="mt-6 font-heading text-3xl leading-tight text-balance">{day.name}</p>
          <p className="mt-3 text-base font-medium">
            {weekdayName(day.date)} · {whenLabel(daysAway)}
          </p>
          <p className="mt-1 max-w-[18rem] text-base opacity-85">{whenToGo(day.date, daysAway)}</p>
          {day.note && <p className="mt-3 max-w-[20rem] text-sm opacity-85">{day.note}</p>}
          <div className="min-h-7 flex-1" />
          <a
            href="#calendar"
            className={appButtonClasses({
              size: "lg",
              className:
                "w-full bg-primary-foreground text-primary hover:bg-primary-foreground/90 dark:bg-primary dark:text-primary-foreground dark:hover:bg-primary/90",
            })}
          >
            Remind me on my phone
          </a>
        </div>
      ) : (
        <div className="flex w-full flex-col items-center">
          <Skeleton className="mt-6 h-32 w-32 bg-primary-foreground/15" />
          <Skeleton className="mt-8 h-8 w-4/5 bg-primary-foreground/15" />
          <Skeleton className="mt-4 h-5 w-1/2 bg-primary-foreground/15" />
        </div>
      )}
    </section>
  );
}
