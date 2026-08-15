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
    <article className="px-5 pt-5">
      <Link href={`/c/${slugOf(c.key)}`} className="text-[13px] text-muted">
        ‹ Aawazein
      </Link>

      {!c.briefable && (
        <p className="mt-4 rounded-xl bg-marigold/12 px-4 py-3 text-[13px] leading-relaxed">
          Yeh abhi chhapne layak nahi hai. Sirf format dikhane ke liye khula hai.
        </p>
      )}

      <p className="mt-5 text-[11px] font-semibold uppercase tracking-[0.18em] text-marigold">
        Sunwai · Fact brief
      </p>
      <h1 className="mt-2 font-display text-[30px] font-semibold leading-[1.15] tracking-tight">
        {brief.headline}
      </h1>
      <p className="mt-2.5 text-[13px] text-muted">{brief.dateline}</p>

      <Section title="What the evidence shows">
        <ul className="space-y-3">
          {brief.established.map((e) => (
            <li key={e} className="flex gap-3">
              <span className="mt-[9px] size-1.5 shrink-0 rounded-full bg-forest" />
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
              <span className="font-display font-semibold text-marigold">?</span>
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
        <p className="mt-4 rounded-xl bg-sunk px-4 py-3 text-[13px] leading-relaxed text-ink-2">
          Sunwai does not certify claims as true and issues no verified badge. We are accountable
          for these counts being accurate — not for the conclusion drawn from them.
        </p>
      </Section>

      <p className="mt-8 pb-4 text-center text-[12.5px] text-muted">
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
      <div className="font-display text-[16px] leading-[1.65]">{children}</div>
    </section>
  );
}
