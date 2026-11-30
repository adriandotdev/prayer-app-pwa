import type { Metadata } from "next";

import { AddToCalendar } from "@/components/holy-days/add-to-calendar";
import { NextHolyDay } from "@/components/holy-days/next-holy-day";
import { UpcomingHolyDays } from "@/components/holy-days/upcoming-holy-days";
import { PageHeader } from "@/components/layout/page-header";
import { HOLY_DAYS } from "@/lib/liturgy/obligation";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Holy days of obligation in the Philippines",
  description:
    "Araw ng Pangilin: the days Catholics in the Philippines are obliged to attend Mass. Every Sunday, January 1, December 8 and December 25, with calendar reminders.",
  path: "/holy-days",
});

const MONTH_DAY = new Intl.DateTimeFormat("en", { month: "long", day: "numeric", timeZone: "UTC" });

const SOURCES = [
  { href: "https://cbcponline.net/updated-complementary-norms-to-the-1983-canon-law-of-the-cbcp/", label: "CBCP Complementary Norms (Canon 1246)" },
  { href: "https://www.vatican.va/archive/cod-iuris-canonici/eng/documents/cic_lib4-cann1244-1253_en.html", label: "Code of Canon Law, canons 1244–1253" },
  { href: "https://www.americamagazine.org/faith/2025/01/29/vatican-clarifies-rules-transferred-holy-day-obligation-249805", label: "Holy See note on transferred holy days, January 2025 (news report)" },
];

const NOTES = [
  { title: "The evening before counts", body: "A Mass on the day itself or on the evening before fulfils the obligation." },
  {
    title: "When December 8 is a Sunday",
    body: "As in 2030, Mass is due that day as a Sunday of Advent. The Immaculate Conception moves to December 9, and the obligation does not move with it.",
  },
  { title: "A day off work", body: "December 8 is also a special non-working holiday (Republic Act No. 10966)." },
  {
    title: "If you cannot go",
    body: "If you are sick or cannot attend for a serious reason, speak with your priest. These rules are for the Philippines; other countries differ. A later notice from your bishop or parish comes first.",
  },
];

export default function HolyDaysPage() {
  return (
    <article className="mx-auto max-w-3xl lg:max-w-none">
      <PageHeader
        title="Holy days of obligation"
        description="Araw ng Pangilin: the days Catholics in the Philippines are asked to attend Mass."
      />
      <div className="grid gap-12 lg:grid-cols-[22rem_1fr] lg:gap-8">
        <div className="lg:sticky lg:top-8 lg:self-start">
          <NextHolyDay />
        </div>
        <div className="flex min-w-0 flex-col gap-12">
          <UpcomingHolyDays />
          <AddToCalendar />

          <section aria-labelledby="rules-title" className="text-base leading-relaxed">
            <h2 id="rules-title" className="font-heading text-4xl">
              When to go to Mass
            </h2>
            <p className="mt-3 max-w-prose text-xl leading-snug">Every Sunday, and on these three dates each year.</p>
            <dl className="mt-6 space-y-5">
              {HOLY_DAYS.map((holy) => (
                <div key={holy.id}>
                  <dt className="font-heading text-3xl leading-none font-semibold lining-nums">
                    {MONTH_DAY.format(new Date(Date.UTC(2026, holy.month - 1, holy.day)))}
                  </dt>
                  <dd className="mt-1">
                    {holy.name} ({holy.about})
                  </dd>
                </div>
              ))}
            </dl>

            <div className="mt-8 max-w-prose space-y-6">
              {NOTES.map((note) => (
                <div key={note.title}>
                  <h3 className="font-sans text-base font-semibold tracking-normal">{note.title}</h3>
                  <p className="mt-1">{note.body}</p>
                </div>
              ))}
            </div>

            <h3 className="font-sans mt-8 text-base font-semibold tracking-normal">Sources</h3>
            <ul className="mt-1">
              {SOURCES.map((source) => (
                <li key={source.href}>
                  <a href={source.href} target="_blank" rel="noopener noreferrer" className="inline-block py-2.5 underline underline-offset-4">
                    {source.label}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </article>
  );
}
