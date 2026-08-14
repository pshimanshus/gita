import Link from "next/link";
import { rankClusters, summarise, type ClusterSummary } from "@/lib/cluster";
import type { ClaimStanding } from "@/lib/claim";
import { DEMO_CLUSTERS } from "@/lib/demo-data";

/**
 * The feed.
 *
 * Note what is not on this page: no like counts, no view counts, no follower
 * counts, no author names competing for attention. Clusters rise on
 * corroboration, how long an authority has stayed silent, and how much is
 * owed — see rankClusters. That is the whole difference between this and every
 * other place an Indian citizen can complain in public.
 */
export default function Feed({ searchParams }: { searchParams: Promise<{ district?: string }> }) {
  return <FeedBody searchParams={searchParams} />;
}

async function FeedBody({ searchParams }: { searchParams: Promise<{ district?: string }> }) {
  const { district = null } = await searchParams;

  const clusters = DEMO_CLUSTERS.map(({ key, records, filings, options }) =>
    summarise(key, records, filings, options),
  );
  const ranked = rankClusters(clusters, district);

  return (
    <main className="mx-auto min-h-screen max-w-3xl px-6 py-12">
      <header className="mb-10">
        <Link href="/" className="text-sm text-neutral-500 underline underline-offset-4">
          ← सुनवाई
        </Link>
        <h1 className="mt-4 text-2xl font-bold">Patterns</h1>
        <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">
          Individual reports that share a place, a category, and a counterparty are merged. What you
          see is the pattern, not the loudest post.
          {district && <> Showing {district} first.</>}
        </p>
      </header>

      <ol className="space-y-4">
        {ranked.map((c) => (
          <li key={c.key}>
            <ClusterCard cluster={c} />
          </li>
        ))}
      </ol>

      <p className="mt-12 text-xs text-neutral-400">
        Demo data. Ranking is live — see <code>src/lib/cluster/index.ts</code>.
      </p>
    </main>
  );
}

function ClusterCard({ cluster: c }: { cluster: ClusterSummary }) {
  const rupees = Math.round(c.totalClaimedPaise / 100);

  return (
    <article className="rounded-lg border border-neutral-200 p-5 dark:border-neutral-800">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-semibold">
          <Link
            href={`/c/${encodeURIComponent(c.key)}`}
            className="underline-offset-4 hover:underline"
          >
            {c.counterparty ?? "Unnamed counterparty"}
          </Link>
          {c.district && <span className="text-neutral-500"> · {c.district}</span>}
        </h2>
        <span className="shrink-0 rounded-full bg-neutral-200 px-2.5 py-0.5 text-xs dark:bg-neutral-800">
          {c.category.replace(/_/g, " ")}
        </span>
      </div>

      <div className="mt-3 flex items-center gap-3">
        <StandingBadge standing={c.standing} />
        {c.briefable && (
          <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
            Ready for a fact brief
          </span>
        )}
      </div>

      {/* The evidence line, in place of a "verified" badge. Every item here is
          a countable fact we can defend — never a judgement about the claim. */}
      <p className="mt-3 text-sm text-neutral-700 dark:text-neutral-300">
        {c.evidence.join(" · ")}
      </p>

      {c.integrityFlags.length > 0 && (
        <p className="mt-3 rounded border border-amber-400 bg-amber-50 px-3 py-2 text-xs text-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
          Corroboration pattern: {c.integrityFlags.join(", ")}. Counted at{" "}
          {Math.round(c.ladder.integrity * 100)}% weight.
        </p>
      )}

      <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2 text-sm sm:grid-cols-3">
        {rupees > 0 && (
          <Stat label="Claimed" value={`₹${rupees.toLocaleString("en-IN")}`} />
        )}
        <Stat label="Filed" value={`${c.filingsSubmitted}`} />
        {c.longestSilenceDays !== null && (
          <Stat
            label="Longest silence"
            value={`${c.longestSilenceDays} days`}
            emphasis={c.longestSilenceDays > 30}
          />
        )}
      </dl>

      {c.longestSilenceDays !== null && c.longestSilenceDays > 30 && (
        <p className="mt-4 border-l-2 border-red-500 pl-3 text-sm text-neutral-600 dark:text-neutral-400">
          No response for {c.longestSilenceDays} days past the statutory clock.
        </p>
      )}
    </article>
  );
}

/**
 * Standing names the kind of evidence present. It is deliberately not a
 * verdict — we never tell a reader that a claim is true, only what stands
 * behind it. Being the arbiter of truth in India is a fight we would lose and
 * should not pick.
 */
function StandingBadge({ standing }: { standing: ClaimStanding }) {
  const styles: Record<ClaimStanding, string> = {
    spoken: "bg-neutral-200 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300",
    corroborated: "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300",
    attested: "bg-violet-100 text-violet-800 dark:bg-violet-950 dark:text-violet-300",
    documented: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
    established: "bg-emerald-600 text-white dark:bg-emerald-500 dark:text-neutral-950",
    contested: "bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-300",
  };
  return (
    <span className={`rounded px-2 py-0.5 text-xs font-semibold ${styles[standing]}`}>
      {standing}
    </span>
  );
}

function Stat({ label, value, emphasis }: { label: string; value: string; emphasis?: boolean }) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-wide text-neutral-500">{label}</dt>
      <dd className={`tabular-nums ${emphasis ? "font-semibold text-red-600 dark:text-red-400" : ""}`}>
        {value}
      </dd>
    </div>
  );
}
