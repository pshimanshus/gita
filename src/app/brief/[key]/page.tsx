import Link from "next/link";
import { notFound } from "next/navigation";
import { summarise } from "@/lib/cluster";
import { buildBrief } from "@/lib/claim/brief";
import { findDemoCluster } from "@/lib/demo-data";

/**
 * The fact brief — set as a press sheet on paper, not as an app screen.
 *
 * "What this does not establish" gets the same weight as the findings. A brief
 * that only lists what it proves invites the reader to over-read it, and
 * over-reading is how an evidence wire turns into an accusation engine.
 */
export default async function BriefPage({ params }: PageProps<"/brief/[key]">) {
  const { key } = await params;
  const demo = findDemoCluster(decodeURIComponent(key));
  if (!demo) notFound();

  const c = summarise(demo.key, demo.records, demo.filings, demo.options);
  const brief = buildBrief(c);

  return (
    <div className="px-3 pt-5">
      <Link
        href={`/c/${encodeURIComponent(c.key)}`}
        className="font-mono text-[10px] uppercase tracking-[0.2em] text-smudge"
      >
        ← the pattern
      </Link>

      {!c.briefable && (
        <p className="mt-4 border-l-4 border-riso-yellow bg-riso-yellow/10 px-3 py-2 font-mono text-[10px] leading-relaxed text-riso-yellow">
          Does not currently qualify for publication. Shown so the format is reviewable — standing
          is {c.standing}.
        </p>
      )}

      {/* Paper. The brief is the one thing here that is meant to be printed. */}
      <article className="paste mt-4 bg-paper px-5 pb-6 pt-5 text-ink">
        <div className="flex items-center justify-between border-b-2 border-ink pb-2">
          <span className="deva font-display text-sm">सुनवाई</span>
          <span className="font-mono text-[9px] uppercase tracking-[0.25em]">fact brief</span>
        </div>

        <h1 className="mt-4 font-display text-[1.9rem] uppercase leading-[0.94] tracking-tight">
          {brief.headline}
        </h1>
        <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.15em] text-ink/55">
          {brief.dateline}
        </p>

        <Sheet title="What the evidence shows" rule="border-ink">
          <ul className="space-y-2.5">
            {brief.established.map((e) => (
              <li key={e} className="flex gap-2">
                <span className="mt-[3px] size-2 shrink-0 bg-riso-red" />
                <span>{e}</span>
              </li>
            ))}
          </ul>
        </Sheet>

        {/* Deliberately not smaller, not greyer, not collapsed. */}
        <Sheet title="What this does NOT establish" rule="border-riso-pink">
          <ul className="space-y-2.5">
            {brief.notEstablished.map((e) => (
              <li key={e} className="flex gap-2">
                <span className="mt-[3px] size-2 shrink-0 border-2 border-ink" />
                <span>{e}</span>
              </li>
            ))}
          </ul>
        </Sheet>

        <Sheet title="Questions a reporter should put" rule="border-ink">
          <ul className="space-y-2.5">
            {brief.openQuestions.map((q) => (
              <li key={q} className="flex gap-2">
                <span className="font-display">?</span>
                <span>{q}</span>
              </li>
            ))}
          </ul>
        </Sheet>

        <Sheet title="Sourcing" rule="border-ink">
          <p>
            {brief.contactable} speakers recorded first-person accounts. Each recording is hashed
            and timestamped at capture; originals are encrypted and released only on the
            speaker&apos;s explicit instruction. Newsrooms can request contact with speakers who
            opted in.
          </p>
          <p className="mt-3 border-t border-ink/25 pt-3 font-mono text-[10px] leading-relaxed text-ink/65">
            Standing: <strong className="uppercase">{brief.standing}</strong>. Sunwai does not
            certify claims as true and issues no verified badge. We are accountable for these counts
            being accurate, not for the conclusion drawn from them.
          </p>
        </Sheet>
      </article>

      <p className="mt-6 pb-4 text-center font-mono text-[10px] leading-relaxed text-smudge/70">
        Free to read. Free to run. Take the story.
      </p>
    </div>
  );
}

function Sheet({
  title,
  rule,
  children,
}: {
  title: string;
  rule: string;
  children: React.ReactNode;
}) {
  return (
    <section className={`mt-6 border-t-2 pt-3 ${rule}`}>
      <h2 className="mb-3 font-mono text-[10px] font-bold uppercase tracking-[0.2em]">{title}</h2>
      <div className="text-[13px] leading-relaxed">{children}</div>
    </section>
  );
}
