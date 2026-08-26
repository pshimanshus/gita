import Link from "next/link";
import { notFound } from "next/navigation";
import { summarise } from "@/lib/cluster";
import { buildBrief } from "@/lib/claim/brief";
import { findDemoCluster, slugOf } from "@/lib/demo-data";

/**
 * The fact brief — the one screen in the app that is a document, and the only
 * place the editorial serif runs at length.
 *
 * "What this does not establish" carries the same weight as the findings. A
 * brief that only lists what it proves invites the reader to over-read it, and
 * over-reading is how an evidence wire turns into an accusation engine.
 */
export default async function BriefPage({ params }: PageProps<"/brief/[key]">) {
  const { key } = await params;
  const demo = findDemoCluster(decodeURIComponent(key));
  if (!demo) notFound();

  const c = summarise(demo.key, demo.records, demo.filings, demo.options);
  const brief = buildBrief(c);

  return (
    <article className="px-5 pt-6">
      <Link href={`/c/${slugOf(c.key)}`} className="text-[13px] text-muted">
        ‹ Aawazein
      </Link>

      {!c.briefable && (
        <p className="mt-4 rounded-[1.4rem] bg-amber/12 px-5 py-4 text-[13px] leading-relaxed">
          Yeh abhi chhapne layak nahi hai. Sirf format dikhane ke liye khula hai.
        </p>
      )}

      {/* The brief is the one document in the app, so it sits on paper while
          everything else sits on the ground. */}
      <div className="card mt-5 px-5 pb-7 pt-6">
      <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-amber">
        Sunwai · Fact brief
      </p>
      <h1 className="mt-2 text-[27px] font-extrabold leading-[1.14] tracking-[-0.03em]">
        {brief.headline}
      </h1>
      <p className="mt-2.5 text-[13px] text-muted">{brief.dateline}</p>

      <Section title="What the evidence shows">
        <ul className="space-y-3">
          {brief.established.map((e) => (
            <li key={e} className="flex gap-3">
              <span className="mt-[9px] size-1.5 shrink-0 rounded-full bg-green" />
              <span>{e}</span>
            </li>
          ))}
        </ul>
      </Section>

      {/* Same type size, same weight, same prominence as the findings. */}
      <Section title="What this does not establish">
        <ul className="space-y-3">
          {brief.notEstablished.map((e) => (
            <li key={e} className="flex gap-3">
              <span className="mt-[8px] size-1.5 shrink-0 rounded-full border border-muted" />
              <span>{e}</span>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Questions a reporter should put">
        <ul className="space-y-3">
          {brief.openQuestions.map((q) => (
            <li key={q} className="flex gap-3">
              <span className="font-extrabold text-amber">?</span>
              <span>{q}</span>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Sourcing">
        <p>
          {brief.contactable} speakers recorded first-person accounts. Each recording is hashed and
          timestamped at capture; originals are encrypted and released only on the speaker&apos;s
          explicit instruction. Newsrooms can request contact with speakers who opted in.
        </p>
        <p className="mt-4 rounded-[1.4rem] bg-sunk/70 px-5 py-4 text-[13px] leading-relaxed text-ink-2">
          Sunwai does not certify claims as true and issues no verified badge. We are accountable
          for these counts being accurate — not for the conclusion drawn from them.
        </p>
      </Section>
      </div>

      <p className="mt-6 pb-4 text-center text-[12.5px] text-muted">
        Free to read. Free to run. Take the story.
      </p>
    </article>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-7 border-t border-line pt-4">
      <h2 className="mb-3 text-[12px] font-semibold uppercase tracking-[0.14em] text-muted">
        {title}
      </h2>
      <div className="text-[15.5px] leading-[1.6]">{children}</div>
    </section>
  );
}
