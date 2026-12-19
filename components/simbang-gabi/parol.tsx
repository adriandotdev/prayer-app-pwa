/** A small parol (Filipino star lantern). Lit ones are filled and carry a check, so state is not colour alone. */
export function Parol({ lit = false, className }: { lit?: boolean; className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 48 56" className={className} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round">
      <path d="M24 3 29.6 18.3 45.9 18.9 33.1 29 37.5 44.6 24 35.6 10.5 44.6 14.9 29 2.1 18.9 18.4 18.3Z" fill={lit ? "currentColor" : "none"} />
      <path d="M13 43 9 53M35 43l4 10" />
      {lit && <path d="m18 25 4.5 4.5L31 21" style={{ stroke: "var(--primary)" }} strokeWidth="3.5" />}
    </svg>
  );
}
