import Link from "next/link";
import { summarise } from "@/lib/cluster";
import { DEMO_CLUSTERS } from "@/lib/demo-data";

/**
 * The wire — patterns that have earned a publishable fact brief.
 *
 * This is the product's output, and the reason a newsroom would ever open the
 * app. Everything that does not qualify is shown as not qualifying, with the
 * reason, rather than hidden.
 */
export default function Wire() {
  const all = DEMO_CLUSTERS.map(({ key, records, filings, options }) =>
    summarise(key, records, filings, options),
  );
  const ready = all.filter((c) => c.briefable);
  const notYet = all.filter((c) => !c.briefable);

  return (
    <div className="px-4 pt-6">
      <h1 className="font-display text-[2.6rem] uppercase leading-[0.88] tracking-tight">
        The <span className="scrawl">wire</span>
      </h1>
      <p className="mt-4 max-w-[36ch] font-mono text-[11px] leading-relaxed text-smudge">
        Patterns with enough behind them to publish. Free to read, free to run. Take the story — the
        point was never the byline.
      </p>

      <ol className="mt-8 space-y-5">
        {ready.map((c, i) => (
          <li key={c.key} className="paste" style={{ animationDelay: `${i * 80}ms` }}>
            <Link href={`/brief/${encodeURIComponent(c.key)}`} className="block bg-paper p-4 text-ink">
              <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-ink/55">
                {c.district} · filed {c.filingsSubmitted} · silent {c.longestSilenceDays}d
              </p>
              <h2 className="mt-1.5 font-display text-lg uppercase leading-[1.05] tracking-tight">
                {c.voiceCount} people name {c.counterparty}
              </h2>
              <p className="mt-2 font-mono text-[10px] leading-relaxed text-ink/70">
                {c.evidence.join(" · ")}
              </p>
              <p className="mt-2 font-mono text-[10px] font-bold uppercase tracking-wider text-riso-red">
                read brief →
              </p>
            </Link>
          </li>
        ))}
      </ol>

      <h2 className="mt-10 font-mono text-[10px] uppercase tracking-[0.2em] text-smudge">
        Not yet publishable
      </h2>
      <ul className="mt-3 space-y-2">
        {notYet.map((c) => (
          <li key={c.key} className="border border-paper/15 px-3 py-2">
            <Link href={`/c/${encodeURIComponent(c.key)}`}>
              <p className="font-mono text-[11px] text-paper">{c.counterparty}</p>
              <p className="mt-0.5 font-mono text-[10px] leading-relaxed text-smudge">
                {c.standing} ·{" "}
                {c.integrityFlags.length
                  ? c.integrityFlags.join(", ")
                  : "needs documents, or an authority who was asked and stayed silent"}
              </p>
            </Link>
          </li>
        ))}
      </ul>

      <p className="mt-10 pb-4 font-mono text-[10px] leading-relaxed text-smudge/60">
        Demo data. Qualification is live — src/lib/claim/index.ts
      </p>
    </div>
  );
}
