import Link from "next/link";
import { notFound } from "next/navigation";
import { summarise } from "@/lib/cluster";
import { findDemoCluster } from "@/lib/demo-data";
import { Corroborator } from "@/components/Corroborator";
import { StandingStamp } from "@/components/StandingStamp";

export default async function ClusterPage({ params }: PageProps<"/c/[key]">) {
  const { key } = await params;
  const demo = findDemoCluster(decodeURIComponent(key));
  if (!demo) notFound();

  const c = summarise(demo.key, demo.records, demo.filings, demo.options);
  const rupees = Math.round(c.totalClaimedPaise / 100);

  return (
    <div className="px-4 pt-5">
      <Link href="/" className="font-mono text-[10px] uppercase tracking-[0.2em] text-smudge">
        ← all patterns
      </Link>

      <header className="mt-4">
        <div className="flex items-start justify-between gap-3">
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-riso-yellow">
            {c.district} / {c.category.replace(/_/g, " ")}
          </span>
          <StandingStamp standing={c.standing} />
        </div>
        <h1 className="mt-2 font-display text-[2.2rem] uppercase leading-[0.92] tracking-tight">
          {c.counterparty ?? "Unnamed counterparty"}
        </h1>
      </header>

      {/* The evidence, never a verdict. */}
      <section className="paste mt-6 border-y-2 border-paper py-4">
        <h2 className="font-mono text-[10px] uppercase tracking-[0.2em] text-smudge">
          What stands behind this
        </h2>
        <p className="mt-3 font-display text-xl uppercase leading-tight tracking-tight">
          {c.evidence.join(" · ")}
        </p>
        {rupees > 0 && (
          <p className="mt-3 font-mono text-[11px] leading-relaxed text-smudge">
            ₹{rupees.toLocaleString("en-IN")} claimed across {c.voiceCount} accounts
            {c.peopleAffected > c.voiceCount && (
              // Speakers' own estimates overlap, so summing them overcounts.
              // Shown as a reported ceiling, never as a headcount we stand behind.
              <> · speakers report up to {c.peopleAffected} people affected</>
            )}
          </p>
        )}
        <p className="mt-3 font-mono text-[10px] leading-relaxed text-smudge/80">
          We publish the evidence, not a verdict. Nothing here carries a “verified” badge, and
          nothing ever will.
        </p>
      </section>

      {c.integrityFlags.length > 0 && (
        <p className="mt-4 border-l-4 border-riso-pink bg-riso-pink/10 px-3 py-2 font-mono text-[10px] leading-relaxed">
          <span className="font-bold uppercase tracking-wider text-riso-pink">pattern flagged</span>
          <br />
          {c.integrityFlags.join(", ")}. Counted at {Math.round(c.ladder.integrity * 100)}% weight.
        </p>
      )}

      {c.briefable && (
        <Link
          href={`/brief/${encodeURIComponent(c.key)}`}
          className="mt-6 block bg-riso-teal px-4 py-3 text-ink"
        >
          <span className="font-display text-sm uppercase tracking-wide">Read the fact brief →</span>
          <span className="mt-0.5 block font-mono text-[10px] leading-relaxed">
            Sourced, countable, ready for a newsroom.
          </span>
        </Link>
      )}

      <div className="mt-8">
        <Corroborator clusterKey={c.key} />
      </div>

      <p className="mt-8 pb-4 font-mono text-[10px] leading-relaxed text-smudge/60">
        Demo cluster. Corroboration runs the real pipeline — genuinely sealed, structured, matched.
      </p>
    </div>
  );
}
