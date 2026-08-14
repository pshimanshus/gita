import type { ClaimStanding } from "@/lib/claim";

/**
 * Standing, set as a rubber stamp.
 *
 * The stamp is borrowed on purpose: it is the visual grammar of a government
 * office, used here by the people filing against one. But it never says
 * "verified" — it names what kind of evidence exists, and nothing more.
 */
const INK: Record<ClaimStanding, string> = {
  spoken: "text-ink/45",
  corroborated: "text-riso-blue",
  attested: "text-riso-pink",
  documented: "text-riso-teal",
  established: "text-riso-red",
  contested: "text-riso-yellow",
};

export function StandingStamp({ standing }: { standing: ClaimStanding }) {
  return (
    <span
      className={`stamp shrink-0 px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase ${INK[standing]}`}
    >
      {standing}
    </span>
  );
}
