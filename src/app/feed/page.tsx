import Link from "next/link";
import { rankClusters, summarise, type ClusterSummary } from "@/lib/cluster";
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

  const clusters = DEMO_CLUSTERS.map(({ key, records, filings }) =>
    summarise(key, records, filings),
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
          {c.counterparty ?? "Unnamed counterparty"}
          {c.district && <span className="text-neutral-500"> · {c.district}</span>}
        </h2>
        <span className="shrink-0 rounded-full bg-neutral-200 px-2.5 py-0.5 text-xs dark:bg-neutral-800">
          {c.category.replace(/_/g, " ")}
        </span>
      </div>

      <p className="mt-3 text-2xl font-bold tabular-nums">
        {c.voiceCount}
        <span className="ml-2 text-sm font-normal text-neutral-500">
          {c.voiceCount === 1 ? "voice" : "voices"}
          {c.peopleAffected > c.voiceCount && ` · ${c.peopleAffected} people affected`}
        </span>
      </p>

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
