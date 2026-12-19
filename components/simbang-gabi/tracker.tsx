"use client";

import { ExternalLink } from "lucide-react";

import { appButtonClasses } from "@/components/app-button";
import { FIELD } from "@/components/field";
import { longDate, monthDay } from "@/components/holy-days/format";
import { Parol } from "@/components/simbang-gabi/parol";
import { Skeleton } from "@/components/ui/skeleton";
import { usccbReadingsUrl } from "@/lib/liturgy/readings-link";
import { MASS_COUNT, simbangGabi, type SimbangGabi } from "@/lib/liturgy/simbang-gabi";
import { useTodayIso } from "@/lib/liturgy/use-liturgical-day";
import { INTENTION_MAX, saveIntention, toggleAttended, useSimbangGabiRecord } from "@/lib/simbang-gabi/store";
import { useOnline } from "@/lib/use-online";
import { cn } from "@/lib/utils";

/** Client-only date, so the precached page never shows a stale day. */
export function SimbangGabiTracker() {
  const today = useTodayIso();
  if (today === null) {
    return (
      <div aria-busy className="flex flex-col gap-4">
        <Skeleton className="h-52 rounded-3xl" />
        <Skeleton className="h-96 rounded-3xl" />
      </div>
    );
  }
  return <Season today={today} season={simbangGabi(today)} />;
}

function Season({ today, season }: { today: string; season: SimbangGabi }) {
  const { year, phase, masses, current, daysToChristmas } = season;
  const { attended, intention } = useSimbangGabiRecord(year);
  const online = useOnline();
  const countdown = daysToChristmas === 1 ? "Christmas is tomorrow" : `${daysToChristmas} days until Christmas`;

  return (
    <div className="flex flex-col gap-4">
      <section
        aria-labelledby="season-title"
        className="ora-arch flex flex-col items-center rounded-b-[1.75rem] bg-primary px-6 pt-14 pb-8 text-center text-primary-foreground dark:bg-secondary dark:text-secondary-foreground"
      >
        <h2 id="season-title" className="font-heading text-5xl leading-none">
          {current ? `Mass ${current.number} of ${MASS_COUNT}` : phase === "after" ? "Merry Christmas" : "Starts December 15"}
        </h2>
        <p className="mt-3 text-base">
          {current
            ? `December ${14 + current.number} evening or December ${15 + current.number} dawn · ${countdown}`
            : phase === "after"
              ? `You marked ${attended.length} of ${MASS_COUNT} Masses.`
              : `The first Mass of ${year} is the evening of December 15 or the dawn of December 16.`}
        </p>
        {current &&
          (online ? (
            <a
              href={usccbReadingsUrl(current.date)}
              target="_blank"
              rel="noopener noreferrer"
              className={appButtonClasses({
                size: "lg",
                className:
                  "mt-6 w-full bg-primary-foreground text-primary hover:bg-primary-foreground/90 dark:bg-primary dark:text-primary-foreground dark:hover:bg-primary/90",
              })}
            >
              {current.date === today ? "Today’s readings" : `Readings for ${monthDay(current.date)}`}
              <ExternalLink aria-hidden />
              <span className="sr-only">(USCCB website, opens in a new tab)</span>
            </a>
          ) : (
            <p className="mt-6 text-sm opacity-85">The readings need a connection.</p>
          ))}
      </section>

      <section aria-labelledby="masses-title" className="rounded-3xl bg-card p-5 lg:p-8">
        <h2 id="masses-title" className="font-heading text-4xl leading-none">
          Your nine Masses
        </h2>
        <p className="mt-3 text-base text-muted-foreground" role="status">
          {phase === "before" ? "Each Mass is the evening before or at dawn. Its star opens on the evening date." : `${attended.length} of ${MASS_COUNT} marked. Go the evening before or at dawn, then tap the star.`}
        </p>
        <ul className="mt-5 grid grid-cols-3 gap-2 sm:gap-3">
          {masses.map((mass) => {
            const lit = mass.open && attended.includes(mass.number);
            return (
              <li key={mass.number}>
                <button
                  type="button"
                  disabled={!mass.open}
                  aria-pressed={lit}
                  aria-label={`Mass ${mass.number}, evening of December ${14 + mass.number} or dawn of December ${15 + mass.number}`}
                  onClick={() => toggleAttended(year, mass.number)}
                  className={cn(
                    "flex min-h-28 w-full flex-col items-center justify-center gap-2 rounded-3xl transition-[transform,background-color,color] duration-200 ease-ora active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-45",
                    lit ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground",
                    current?.number === mass.number && "ring-2 ring-ring ring-offset-2 ring-offset-card",
                  )}
                >
                  <Parol lit={lit} className="h-12 w-10" />
                  <span className="text-sm font-medium tabular-nums">Dec {14 + mass.number}–{15 + mass.number}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="intention-title" className="rounded-3xl bg-card p-5 lg:p-8">
        <h2 id="intention-title" className="font-heading text-4xl leading-none">
          <label htmlFor="simbang-intention">Your intention</label>
        </h2>
        <p id="intention-note" className="mt-3 text-base text-muted-foreground">
          What are you praying for over these nine Masses? Saved on this device only.
        </p>
        <textarea
          id="simbang-intention"
          aria-describedby="intention-note"
          value={intention}
          maxLength={INTENTION_MAX}
          rows={4}
          onChange={(event) => saveIntention(year, event.target.value)}
          className={cn(FIELD, "mt-4 w-full py-3")}
        />
      </section>
    </div>
  );
}
