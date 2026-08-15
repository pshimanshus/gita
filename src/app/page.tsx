import Link from "next/link";
import { rankClusters, summarise, type ClusterSummary } from "@/lib/cluster";
import { DEMO_CLUSTERS, slugOf, type DemoVoice } from "@/lib/demo-data";
import { VoiceNote } from "@/components/VoiceNote";
import { Avatar, AvatarStack } from "@/components/Avatar";

/**
 * The feed.
 *
 * Each card leads with one person you can actually hear. The counts come after,
 * because "37 voices" means nothing until you have listened to one of them.
 *
 * Deliberately absent: likes, views, followers, share counts, and any control
 * that registers approval. Cards rise on integrity-discounted corroboration,
 * how long an authority has stayed silent, and how much is owed.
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
    <div className="px-4 pt-5">
      <h1 className="font-display text-[26px] font-semibold leading-snug tracking-tight">
        Aaj log kya keh rahe hain
      </h1>
      <p className="mt-1 text-[14px] leading-relaxed text-muted">
        Alag-alag log, ek hi baat. Jo saath milte hain, wahi upar aate hain.
      </p>

      <ol className="mt-6 space-y-5">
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
      <div className="flex items-center gap-3 px-4 pt-4">
        <Avatar seed={lead.id} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[15px] font-semibold leading-tight">
            {c.district}
            <span className="font-normal text-muted"> · {lead.language}</span>
          </p>
          <p className="text-[12px] text-muted">{lead.ago}</p>
        </div>
        {c.longestSilenceDays !== null && c.longestSilenceDays > 30 && (
          <span className="shrink-0 rounded-full bg-rust/10 px-2.5 py-1 text-[11px] font-semibold text-rust">
            {c.longestSilenceDays}d chuppi
          </span>
        )}
      </div>

      {/* The voice itself, first. Everything below is context for it. */}
      <div className="px-4 pt-3">
        <VoiceNote seed={lead.id} seconds={lead.seconds} transcript={lead.said} />
      </div>

      {others > 0 && (
        <Link
          href={`/c/${slugOf(c.key)}`}
          className="mt-4 flex items-center gap-3 bg-sunk px-4 py-3 transition-colors hover:bg-line/60"
        >
          <AvatarStack seeds={voices.slice(1, 4).map((v) => v.id)} extra={Math.max(0, others - 3)} />
          <span className="flex-1 text-[14px] leading-tight">
            <strong className="font-semibold">{others} aur logon</strong> ne yahi kaha
            <span className="block text-[12px] text-muted">
              {c.counterparty} · sab sunne ke liye tap karein
            </span>
          </span>
          <span className="text-muted">›</span>
        </Link>
      )}

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 text-[12.5px] text-muted">
        {rupees > 0 && (
          <span>
            <strong className="font-semibold text-ink">₹{rupees.toLocaleString("en-IN")}</strong>{" "}
            baaki
          </span>
        )}
        {c.filingsSubmitted > 0 && (
          <span>
            <strong className="font-semibold text-ink">{c.filingsSubmitted}</strong> shikayat darj
          </span>
        )}
        {c.briefable && (
          <span className="ml-auto font-semibold text-forest">Tathya taiyaar →</span>
        )}
      </div>

      {flagged && (
        <p className="border-t border-line bg-marigold/8 px-4 py-2.5 text-[12px] leading-relaxed text-ink-2">
          <strong className="font-semibold">Yeh pattern shaq ke daayre mein hai.</strong> Ek hi jagah
          se, ek hi waqt, kam devices — isliye iska wazan {Math.round(c.ladder.integrity * 100)}% hi
          gina gaya.
        </p>
      )}
    </article>
  );
}
