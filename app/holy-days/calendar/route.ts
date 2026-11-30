import { massDaysCalendar } from "@/lib/liturgy/ics";

/** The days of obligation as a calendar file. `?sundays=1` adds a weekly Sunday event. */
export function GET(request: Request) {
  const sundays = new URL(request.url).searchParams.get("sundays") === "1";
  return new Response(massDaysCalendar({ sundays }), {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'inline; filename="ora-mass-days.ics"',
    },
  });
}
