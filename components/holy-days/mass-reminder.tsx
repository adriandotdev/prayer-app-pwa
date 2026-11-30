"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { AppButton } from "@/components/app-button";
import { DateLeaf } from "@/components/holy-days/date-leaf";
import { longDate, whenLabel } from "@/components/holy-days/format";
import { reminders } from "@/lib/liturgy/obligation";
import { useTodayIso } from "@/lib/liturgy/use-liturgical-day";

/**
 * Upcoming days of obligation. Renders nothing on the server and when none is near. `compact` is a
 * single link, for screens where something else is the main task.
 */
export function MassReminder({ compact = false }: { compact?: boolean }) {
  const today = useTodayIso();
  const upcoming = today === null ? [] : reminders(today);
  if (upcoming.length === 0) return null;

  if (compact) {
    return (
      <Link href="/holy-days" className="ora-row ora-enter flex min-h-16 items-center gap-4 rounded-3xl bg-card p-3 pr-5">
        <DateLeaf iso={upcoming[0].date} />
        <span className="min-w-0 flex-1">
          <span lang="fil" className="block text-sm font-medium text-muted-foreground">
            Araw ng Pangilin
          </span>
          {upcoming.map((day) => (
            <span key={day.date} className="mt-1 block text-base">
              <span className="font-medium">{whenLabel(day.daysAway)}:</span> {day.name}
            </span>
          ))}
        </span>
        <ArrowRight aria-hidden className="size-5 shrink-0 text-primary" />
      </Link>
    );
  }

  return (
    <section aria-labelledby="mass-reminder-title" className="ora-enter rounded-3xl bg-card p-6 lg:p-8">
      <h2 id="mass-reminder-title" lang="fil" className="font-heading text-4xl leading-none">
        Araw ng Pangilin
      </h2>
      <ul className="mt-5 space-y-5">
        {upcoming.map((day) => (
          <li key={day.date} className="flex gap-4">
            <DateLeaf iso={day.date} />
            <div className="min-w-0 self-center">
              <p className="font-heading text-2xl leading-tight font-semibold">{day.name}</p>
              <p className="mt-1 text-base">
                <span className="font-medium">{whenLabel(day.daysAway)}</span>
                <span aria-hidden> · </span>
                <span className="sr-only">, </span>
                <time dateTime={day.date}>{longDate(day.date)}</time>
              </p>
              {day.note && <p className="mt-2 text-sm text-muted-foreground">{day.note}</p>}
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-5 text-base text-muted-foreground">Mass on the day or the evening before counts.</p>
      <AppButton href="/holy-days" size="lg" className="mt-5 w-full sm:w-auto">
        See all Mass days
        <ArrowRight aria-hidden />
      </AppButton>
    </section>
  );
}
