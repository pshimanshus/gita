import Link from "next/link";
import { notFound } from "next/navigation";
import { summarise } from "@/lib/cluster";
import { findDemoCluster } from "@/lib/demo-data";
import { Corroborator } from "@/components/Corroborator";

export default async function ClusterPage({ params }: PageProps<"/c/[key]">) {
  const { key } = await params;
  const decoded = decodeURIComponent(key);
  const demo = findDemoCluster(decoded);
  if (!demo) notFound();

  const c = summarise(demo.key, demo.records, demo.filings, demo.options);
  const rupees = Math.round(c.totalClaimedPaise / 100);

  return (
    <main className="mx-auto min-h-screen max-w-3xl px-6 py-12">
      <Link href="/feed" className="text-sm text-neutral-500 underline underline-offset-4">
        ← Patterns
      </Link>

      <header className="mt-4 mb-8">
        <h1 className="text-2xl font-bold">{c.counterparty ?? "Unnamed counterparty"}</h1>
        <p className="mt-1 text-neutral-500">
          {c.district} · {c.category.replace(/_/g, " ")}
        </p>
      </header>

      {/* The evidence line, never a verdict. See src/lib/claim. */}
      <section className="rounded-lg border border-neutral-200 p-5 dark:border-neutral-800">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
          What stands behind this
        </h2>
        <p className="mt-3 text-lg">{c.evidence.join(" · ")}</p>
        {rupees > 0 && (
          <p className="mt-2 text-sm text-neutral-500">
            ₹{rupees.toLocaleString("en-IN")} claimed across {c.peopleAffected} people
          </p>
        )}
        <p className="mt-4 text-xs text-neutral-500">
          Standing: <strong>{c.standing}</strong>. We publish the evidence, not a verdict — no
          claim here carries a &ldquo;verified&rdquo; badge.
        </p>
        {c.integrityFlags.length > 0 && (
          <p className="mt-3 rounded border border-amber-400 bg-amber-50 px-3 py-2 text-xs text-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
            Corroboration pattern: {c.integrityFlags.join(", ")}. Counted at{" "}
            {Math.round(c.ladder.integrity * 100)}% weight.
          </p>
        )}
      </section>

      <div className="mt-8">
        <Corroborator clusterKey={c.key} />
      </div>

      <p className="mt-10 text-xs text-neutral-400">
        Demo cluster. Corroboration runs the real pipeline — your recording is genuinely sealed,
        transcribed, structured, and matched.
      </p>
    </main>
  );
}
