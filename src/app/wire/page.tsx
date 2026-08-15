import Link from "next/link";
import { summarise } from "@/lib/cluster";
import { DEMO_CLUSTERS, slugOf } from "@/lib/demo-data";

/**
 * The wire — patterns with enough behind them to publish.
 *
 * Everything that does not qualify is shown as not qualifying, with the reason,
 * rather than hidden. A wire that only shows its wins is a marketing page.
 */
export default function Wire() {
  const all = DEMO_CLUSTERS.map((d) => summarise(d.key, d.records, d.filings, d.options));
  const ready = all.filter((c) => c.briefable);
  const notYet = all.filter((c) => !c.briefable);

  return (
    <div className="px-4 pt-5">
      <h1 className="font-display text-[26px] font-semibold leading-snug tracking-tight">
        Tathya
      </h1>
      <p className="mt-1 text-[14px] leading-relaxed text-muted">
        Jin baaton ke peeche kaafi sabooth jama ho gaye. Padhne ke liye khula, chhapne ke liye
        khula.
      </p>

      <ul className="mt-6 space-y-3">
        {ready.map((c, i) => (
          <li key={c.key} className="rise" style={{ animationDelay: `${i * 70}ms` }}>
            <Link href={`/brief/${slugOf(c.key)}`} className="card block p-5">
              <p className="text-[12px] font-semibold uppercase tracking-wider text-muted">
                {c.district}
              </p>
              <h2 className="mt-1.5 font-display text-[19px] font-semibold leading-snug tracking-tight">
                {c.voiceCount} logon ne {c.counterparty} ka naam liya
              </h2>
              <p className="mt-2 text-[13px] leading-relaxed text-muted">
                {c.evidence.join(" · ")}
              </p>
              <p className="mt-3 text-[13px] font-semibold text-forest">Poora tathya padhein →</p>
            </Link>
          </li>
        ))}
      </ul>

      <h2 className="mt-9 text-[13px] font-semibold uppercase tracking-wider text-muted">
        Abhi taiyaar nahi
      </h2>
      <ul className="mt-3 space-y-2">
        {notYet.map((c) => (
          <li key={c.key}>
            <Link href={`/c/${slugOf(c.key)}`} className="block rounded-xl bg-sunk px-4 py-3">
              <p className="text-[14px] font-medium">{c.counterparty}</p>
              <p className="mt-0.5 text-[12.5px] leading-relaxed text-muted">
                {c.integrityFlags.length
                  ? "Corroboration pattern par shaq hai"
                  : "Kaagaz chahiye, ya kisi daftar se jawab ka intezaar"}
              </p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
