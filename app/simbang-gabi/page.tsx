import type { Metadata } from "next";
import Link from "next/link";

import { PageHeader } from "@/components/layout/page-header";
import { SimbangGabiTracker } from "@/components/simbang-gabi/tracker";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Simbang Gabi",
  description:
    "Keep track of the nine Simbang Gabi Masses, from the evening of December 15 to the dawn of December 24, hold your intention, and open each day's readings. Works offline, no account needed.",
  path: "/simbang-gabi",
});

const SOURCES = [
  { href: "https://en.wikipedia.org/wiki/Simbang_Gabi", label: "Simbang Gabi (Wikipedia)" },
  {
    href: "https://interaksyon.philstar.com/politics-issues/2023/12/15/266869/key-word-is-simba-not-gabi-archbishop-reminds-catholics-as-simbang-gabi-nears/",
    label: "Archbishop Villegas on Simbang Gabi, CBCP News, 2023",
  },
];

const NOTES = [
  {
    title: "What it is",
    body: "Nine Masses that prepare for Christmas, traditionally at dawn from December 16 to 24. It is often called Misa de Gallo, the rooster’s Mass. It dates from Spanish times, when an early Mass let farmers attend before work.",
  },
  {
    title: "The evening before",
    body: "Many parishes also celebrate each one the evening before, from December 15 to 23, so you can start on the night of the 15th or the morning of the 16th. As Archbishop Socrates Villegas put it, “The key word is simba not gabi”: what matters is the Mass.",
  },
  {
    title: "Your intention",
    body: "Many people bring one intention to all nine Masses. It is a way of praying, not a bargain that earns a wish.",
  },
];

export default function SimbangGabiPage() {
  return (
    <article className="mx-auto max-w-3xl">
      <PageHeader title="Simbang Gabi" description="Nine Masses on the way to Christmas, starting the evening of December 15 or the dawn of December 16." />
      <div className="flex flex-col gap-12">
        <SimbangGabiTracker />

        <section aria-labelledby="about-title" className="text-base leading-relaxed">
          <h2 id="about-title" className="font-heading text-4xl">
            About the tradition
          </h2>
          <p className="mt-3 max-w-prose text-xl leading-snug">
            Simbang Gabi is a devotion, not an obligation. Sunday Mass and{" "}
            <Link href="/holy-days" className="underline underline-offset-4">
              holy days of obligation
            </Link>{" "}
            still apply.
          </p>
          <div className="mt-6 max-w-prose space-y-6">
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
    </article>
  );
}
