import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { monthDay, weekdayName } from "@/components/holy-days/format";
import { parseIsoDate } from "@/lib/liturgy/dates";
import { upcomingHolyDays } from "@/lib/liturgy/obligation";

/** The way to `/holy-days` from Home. It already answers the likeliest question: which day is next. */
export function HolyDaysButton({ today }: { today: string }) {
  const next = upcomingHolyDays(today, 1)[0];

  return (
    <Link
      href="/holy-days"
      className="ora-press flex min-h-18 w-full items-center gap-4 rounded-full bg-secondary p-2 pr-5 text-secondary-foreground hover:bg-accent"
    >
      <span
        aria-hidden
        className="flex size-14 shrink-0 items-center justify-center rounded-full bg-primary font-heading text-3xl leading-none font-semibold text-primary-foreground tabular-nums lining-nums"
      >
        {parseIsoDate(next.date).getDate()}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-base leading-snug font-medium">Holy days of obligation</span>
        <span className="block text-sm text-muted-foreground">
          {next.date === today ? "Today is one" : `Next: ${weekdayName(next.date)}, ${monthDay(next.date)}`}
        </span>
      </span>
      <ArrowRight aria-hidden className="size-5 shrink-0 text-primary" />
    </Link>
  );
}
