import { parseIsoDate } from "@/lib/liturgy/dates";
import { cn } from "@/lib/utils";

const SHORT_MONTH = new Intl.DateTimeFormat("en", { month: "short" });

/**
 * A date in the shape of the chapel arch. Decorative: always put the date in text beside it.
 * Give it a background that is one step away from the surface it sits on.
 */
export function DateLeaf({ iso, className }: { iso: string; className?: string }) {
  const date = parseIsoDate(iso);
  return (
    <span
      aria-hidden
      className={cn("flex h-20 w-16 shrink-0 flex-col items-center justify-end rounded-t-[2rem] rounded-b-2xl bg-secondary pb-2", className)}
    >
      <span className="text-sm leading-none text-muted-foreground">{SHORT_MONTH.format(date)}</span>
      <span className="mt-1 font-heading text-4xl leading-none font-semibold tabular-nums lining-nums">{date.getDate()}</span>
    </span>
  );
}
