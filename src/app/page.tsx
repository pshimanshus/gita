import Link from "next/link";
import { rankClusters, summarise, type ClusterSummary } from "@/lib/cluster";
import { DEMO_CLUSTERS } from "@/lib/demo-data";
import { StandingStamp } from "@/components/StandingStamp";

/**
 * The feed. The app opens here.
 *
 * What is deliberately absent: like counts, view counts, follower counts,
 * author names competing for attention, and any control that lets you register
 * approval. Clusters rise on integrity-discounted corroboration, how long an
 * authority has stayed silent, and how much is owed.
 */
export default function Feed() {
  const clusters = DEMO_CLUSTERS.map(({ key, records, filings, options }) =>
    summarise(key, records, filings, options),
  );
  const ranked = rankClusters(clusters, null);

  return (
    <div className="px-4 pt-6">
      <div className="mb-7">
        <h1 className="font-display text-[2.6rem] leading-[0.88] tracking-tight text-paper uppercase">
          What the
          <br />
          country is
          <br />
          <span className="scrawl">saying</span>
        </h1>
        <p className="mt-4 max-w-[34ch] font-mono text-[11px] leading-relaxed text-smudge">
          Separate accounts naming the same place and the same office are merged. You are looking at
          patterns, not posts. Nothing here trends because it was watched.
        </p>
      </div>

      <ol className="space-y-8">
        {ranked.map((c, i) => (
          <li key={c.key} className="paste" style={{ animationDelay: `${i * 90}ms` }}>
            <ClusterClipping cluster={c} index={i} />
          </li>
        ))}
      </ol>

      <p className="mt-10 pb-4 font-mono text-[10px] leading-relaxed text-smudge/60">
        Demo data. Ranking is live — src/lib/cluster/index.ts
      </p>
    </div>
  );
}

const TILTS = ["-1.1deg", "0.8deg", "-0.5deg", "1.2deg", "-0.9deg"];

function ClusterClipping({ cluster: c, index }: { cluster: ClusterSummary; index: number }) {
  const rupees = Math.round(c.totalClaimedPaise / 100);
  const flagged = c.integrityFlags.length > 0;
  const tilt = TILTS[index % TILTS.length];

  return (
    <Link href={`/c/${encodeURIComponent(c.key)}`} className="block">
      <article
        className="cut relative bg-paper px-5 pb-5 pt-7 text-ink"
        style={{ transform: `rotate(${tilt})`, ["--tilt" as string]: tilt }}
      >
        {/* Halftone wash bleeding in from the corner, like a bad photocopy. */}
        <div
          aria-hidden
          className="halftone pointer-events-none absolute -right-6 -top-6 size-36 text-ink/25"
        />

        <div className="relative flex items-start justify-between gap-3">
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink/55">
            {c.district ?? "location withheld"} / {c.category.replace(/_/g, " ")}
          </span>
          <StandingStamp standing={c.standing} />
        </div>

        <h2 className="relative mt-2 font-display text-[1.65rem] uppercase leading-[0.95] tracking-tight">
          {c.counterparty ?? "Unnamed counterparty"}
        </h2>

        {/* The number that matters, set like a headline count. */}
        <div className="relative mt-4 flex items-end gap-3 border-t-2 border-ink pt-3">
          <span className="font-display text-[3.4rem] leading-[0.8] tracking-tighter">
            {c.voiceCount}
          </span>
          <span className="mb-1 font-mono text-[11px] uppercase leading-tight tracking-wider">
            {c.voiceCount === 1 ? "voice" : "voices"}
            <br />
            <span className="text-ink/55">sealed &amp; separate</span>
          </span>

          {rupees > 0 && (
            <span className="mb-1 ml-auto text-right font-mono text-[11px] uppercase tracking-wider">
              <span className="block text-ink/55">claimed</span>
              <span className="font-display text-lg tracking-tight">
                ₹{rupees.toLocaleString("en-IN")}
              </span>
            </span>
          )}
        </div>

        <p className="relative mt-3 font-mono text-[11px] leading-relaxed text-ink/75">
          {c.evidence.join(" · ")}
        </p>

        {c.longestSilenceDays !== null && c.longestSilenceDays > 30 && (
          <p className="relative mt-3 inline-block bg-riso-red px-2 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-paper">
            silent {c.longestSilenceDays} days
          </p>
        )}

        {flagged && (
          <p className="relative mt-3 border-l-4 border-riso-pink bg-riso-pink/10 px-3 py-2 font-mono text-[10px] leading-relaxed text-ink/80">
            <span className="font-bold uppercase tracking-wider text-riso-pink">
              pattern flagged —
            </span>{" "}
            {c.integrityFlags.join(", ")}. Counted at {Math.round(c.ladder.integrity * 100)}% weight.
          </p>
        )}

        {c.briefable && (
          <p className="relative mt-4 font-mono text-[11px] font-bold uppercase tracking-[0.15em] text-riso-teal">
            → fact brief ready
          </p>
        )}
      </article>
    </Link>
  );
}
