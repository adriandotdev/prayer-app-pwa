"use client";

import { CalendarPlus, ExternalLink } from "lucide-react";
import { useState } from "react";

import { HOLY_DAYS } from "@/lib/liturgy/obligation";
import { googleHolyDayUrl, googleSundayUrl } from "@/lib/liturgy/ics";
import { useTodayIso } from "@/lib/liturgy/use-liturgical-day";
import { AppButton, appButtonClasses } from "@/components/app-button";
import { useOnline } from "@/lib/use-online";
import { cn } from "@/lib/utils";

const SHORT = new Intl.DateTimeFormat("en", { month: "long", day: "numeric" });

export function AddToCalendar() {
  const [sundays, setSundays] = useState(false);
  const today = useTodayIso();
  const online = useOnline();

  const links =
    today === null
      ? []
      : [
          ...HOLY_DAYS.map((holy) => ({
            label: SHORT.format(new Date(2026, holy.month - 1, holy.day)),
            href: googleHolyDayUrl(holy, today),
          })),
          ...(sundays ? [{ label: "Every Sunday", href: googleSundayUrl() }] : []),
        ];

  return (
    <section
      id="calendar"
      aria-labelledby="calendar-title"
      className="scroll-mt-20 rounded-3xl bg-card p-6 md:scroll-mt-6 lg:p-8"
    >
      <h2 id="calendar-title" className="font-heading text-4xl leading-none">
        Get reminded on your phone
      </h2>
      <p className="mt-3 max-w-prose text-base">
        Add the Mass days to your calendar app, and it can remind you even when Ora is closed.
      </p>

      {/* The whole row is the switch, so a thumb cannot miss it. */}
      <button
        type="button"
        role="switch"
        aria-checked={sundays}
        aria-labelledby="sundays-label"
        aria-describedby="sundays-effect"
        onClick={() => setSundays((on) => !on)}
        className="ora-row mt-6 flex min-h-20 w-full items-center justify-between gap-4 rounded-3xl bg-secondary px-5 py-3 text-left text-secondary-foreground"
      >
        <span className="min-w-0">
          <span id="sundays-label" className="block text-lg font-medium">
            Include every Sunday
          </span>
          <span id="sundays-effect" className="mt-0.5 block text-base text-muted-foreground">
            {sundays ? "The three holy days and every Sunday" : "Only the three holy days"}
          </span>
        </span>
        <span
          aria-hidden
          className={cn("relative block h-8 w-14 shrink-0 rounded-full transition-colors duration-200", sundays ? "bg-primary" : "bg-foreground/25")}
        >
          <span
            className={cn(
              "absolute top-1 left-1 size-6 rounded-full transition-transform duration-200 ease-ora",
              sundays ? "translate-x-6 bg-primary-foreground" : "bg-card dark:bg-foreground",
            )}
          />
        </span>
      </button>

      {online ? (
        <>
          {/* A plain anchor: this is a file, not a page for the router to load. */}
          <a
            href={sundays ? "/holy-days/calendar?sundays=1" : "/holy-days/calendar"}
            className={appButtonClasses({ size: "lg", className: "mt-3 w-full" })}
          >
            <CalendarPlus aria-hidden />
            Add to calendar
          </a>
          <p className="mt-3 text-sm text-muted-foreground">
            The calendar file repeats every year and asks for alerts at 6 PM the evening before and 7 AM on the day.
          </p>

          <h3 className="font-sans mt-8 text-base font-medium tracking-normal">Or add to Google Calendar, one at a time</h3>
          <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {links.map(({ label, href }) => (
              <li key={label}>
                <AppButton href={href} variant="outline" target="_blank" rel="noopener noreferrer" className="w-full justify-between">
                  {label}
                  <ExternalLink aria-hidden />
                  <span className="sr-only">(Google Calendar, opens in a new tab)</span>
                </AppButton>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm text-muted-foreground">
            Google Calendar uses its own notification settings, so check that each event has an alert.
          </p>
        </>
      ) : (
        <p className="mt-5 text-base text-muted-foreground">Adding to a calendar needs a connection.</p>
      )}
    </section>
  );
}
