import Link from "next/link";
import { rankClusters, summarise, type ClusterSummary } from "@/lib/cluster";
import { DEMO_CLUSTERS, slugOf, type DemoVoice } from "@/lib/demo-data";
import { VoiceNote } from "@/components/VoiceNote";
import { Avatar, AvatarStack } from "@/components/Avatar";

/**
 * The feed.
 *
 * Each card leads with one person you can hear. The counts follow, because
 * "37 voices" means nothing until you have listened to one of them.
 *
 * Deliberately absent: likes, views, followers, and any control that registers
 * approval. Cards rise on integrity-discounted corroboration, how long an
 * authority has stayed silent, and how much is owed.
 */
export default function Feed() {
  const clusters = DEMO_CLUSTERS.map((d) => ({
    summary: summarise(d.key, d.records, d.filings, d.options),
    voices: d.voices as DemoVoice[],
  }));
  const ranked = rankClusters(
    clusters.map((c) => c.summary),
    null,
  );

  return (
    <div className="px-5 pt-8">
      <h1 className="text-[30px] font-extrabold leading-[1.1] tracking-[-0.03em]">
        Aaj log kya
        <br />
        keh rahe hain
      </h1>
      <p className="mt-2.5 text-[14.5px] leading-relaxed text-muted">
        Alag-alag log, ek hi baat.
      </p>

      <ol className="mt-7 space-y-4">
        {ranked.map((summary, i) => {
          const voices = clusters.find((c) => c.summary.key === summary.key)!.voices;
          return (
            <li key={summary.key} className="rise" style={{ animationDelay: `${i * 70}ms` }}>
              <PatternCard summary={summary} voices={voices} />
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function PatternCard({ summary: c, voices }: { summary: ClusterSummary; voices: DemoVoice[] }) {
  const lead = voices[0];
  const others = c.voiceCount - 1;
  const rupees = Math.round(c.totalClaimedPaise / 100);
  const flagged = c.integrityFlags.length > 0;

  return (
    <article className="card overflow-hidden">
      <div className="flex items-center gap-3 px-5 pt-5">
        <Avatar seed={lead.id} size={40} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[15.5px] font-bold leading-tight">{c.district}</p>
          <p className="text-[12.5px] text-muted">
            {lead.language} · {lead.ago}
          </p>
        </div>
        {c.longestSilenceDays !== null && c.longestSilenceDays > 30 && (
          <span className="shrink-0 rounded-full bg-red/10 px-3 py-1.5 text-[12px] font-bold text-red">
            {c.longestSilenceDays}d chuppi
          </span>
        )}
      </div>

      {/* The voice itself, first. */}
      <div className="px-5 pt-4">
        <VoiceNote seed={lead.id} seconds={lead.seconds} transcript={lead.said} />
      </div>

      {others > 0 && (
        <Link
          href={`/c/${slugOf(c.key)}`}
          className="mx-3 mb-3 mt-4 flex items-center gap-3 rounded-[1.4rem] bg-sunk/70 px-4 py-3.5 transition-colors active:bg-sunk"
        >
          <AvatarStack seeds={voices.slice(1, 4).map((v) => v.id)} extra={Math.max(0, others - 3)} />
          <span className="min-w-0 flex-1">
            <span className="block text-[14px] font-bold leading-tight">
              {others} aur logon ne yahi kaha
            </span>
            <span className="mt-0.5 block truncate text-[12.5px] text-muted">{c.counterparty}</span>
          </span>
          <span className="text-muted">›</span>
        </Link>
      )}

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 px-5 pb-5 text-[13px] text-muted">
        {rupees > 0 && (
          <span>
            <strong className="font-bold text-ink">₹{rupees.toLocaleString("en-IN")}</strong> baaki
          </span>
        )}
        {c.filingsSubmitted > 0 && (
          <span>
            <strong className="font-bold text-ink">{c.filingsSubmitted}</strong> shikayat
          </span>
        )}
        {c.briefable && <span className="ml-auto font-bold text-green">Tathya taiyaar →</span>}
      </div>

      {flagged && (
        <p className="border-t border-line bg-amber/8 px-5 py-3 text-[12.5px] leading-relaxed text-ink-2">
          <strong className="font-bold">Is pattern par shaq hai.</strong> Ek hi jagah se, ek hi
          waqt, kam devices — isliye iska wazan sirf {Math.round(c.ladder.integrity * 100)}% gina
          gaya.
        </p>
      )}
    </article>
  );
}
