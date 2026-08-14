import Link from "next/link";
import { notFound } from "next/navigation";
import { summarise } from "@/lib/cluster";
import { buildBrief } from "@/lib/claim/brief";
import { findDemoCluster } from "@/lib/demo-data";

/**
 * The fact brief — the output the whole system exists to produce.
 *
 * Note that "What this does not establish" is given the same visual weight as
 * the findings. That is deliberate: a brief which only lists what it proves
 * invites the reader to over-read it, and over-reading is how an evidence wire
 * turns into an accusation engine.
 */
export default async function BriefPage({ params }: PageProps<"/brief/[key]">) {
  const { key } = await params;
  const demo = findDemoCluster(decodeURIComponent(key));
  if (!demo) notFound();

  const c = summarise(demo.key, demo.records, demo.filings, demo.options);
  const brief = buildBrief(c);

  return (
    <main className="mx-auto min-h-screen max-w-2xl px-6 py-12">
      <Link
        href={`/c/${encodeURIComponent(c.key)}`}
        className="text-sm text-neutral-500 underline underline-offset-4"
      >
        ← Back to the pattern
      </Link>

      {!c.briefable && (
        <p className="mt-6 rounded border border-amber-400 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
          This pattern does not currently qualify for publication as a brief. Shown here so the
          format is reviewable — standing is <strong>{c.standing}</strong>.
        </p>
      )}

      <article className="mt-8">
        <p className="text-xs uppercase tracking-[0.2em] text-neutral-500">Sunwai fact brief</p>
        <h1 className="mt-3 text-3xl font-bold leading-tight text-balance">{brief.headline}</h1>
        <p className="mt-3 text-sm text-neutral-500">{brief.dateline}</p>

        <Block title="What the evidence shows">
          <ul className="space-y-2">
            {brief.established.map((e) => (
              <li key={e} className="border-l-2 border-emerald-500 pl-3">
                {e}
              </li>
            ))}
          </ul>
        </Block>

        <Block title="What this does not establish">
          <ul className="space-y-2">
            {brief.notEstablished.map((e) => (
              <li key={e} className="border-l-2 border-neutral-400 pl-3 text-neutral-600 dark:text-neutral-400">
                {e}
              </li>
            ))}
          </ul>
        </Block>

        <Block title="Questions a reporter should put">
          <ul className="space-y-2">
            {brief.openQuestions.map((q) => (
              <li key={q} className="border-l-2 border-blue-500 pl-3">
                {q}
              </li>
            ))}
          </ul>
        </Block>

        <Block title="Sourcing">
          <p className="text-neutral-600 dark:text-neutral-400">
            {brief.contactable} speakers recorded first-person accounts. Each recording is hashed
            and timestamped at capture; originals are encrypted and released only on the
            speaker&apos;s explicit instruction. Newsrooms can request contact with speakers who
            opted in.
          </p>
          <p className="mt-3 text-xs text-neutral-500">
            Standing: <strong>{brief.standing}</strong>. Sunwai does not certify claims as true and
            issues no verified badge. We are accountable for these counts being accurate, not for
            the conclusion drawn from them.
          </p>
        </Block>
      </article>
    </main>
  );
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-9">
      <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-neutral-500">
        {title}
      </h2>
      <div className="text-sm leading-relaxed">{children}</div>
    </section>
  );
}
