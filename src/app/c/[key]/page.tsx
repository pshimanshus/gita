import Link from "next/link";
import { notFound } from "next/navigation";
import { summarise } from "@/lib/cluster";
import { findDemoCluster, slugOf, type DemoVoice } from "@/lib/demo-data";
import { Corroborator } from "@/components/Corroborator";
import { VoiceNote } from "@/components/VoiceNote";
import { Avatar } from "@/components/Avatar";

export default async function ClusterPage({ params }: PageProps<"/c/[key]">) {
  const { key } = await params;
  const demo = findDemoCluster(decodeURIComponent(key));
  if (!demo) notFound();

  const c = summarise(demo.key, demo.records, demo.filings, demo.options);
  const voices = demo.voices as DemoVoice[];
  const rupees = Math.round(c.totalClaimedPaise / 100);

  return (
    <div>
      <div className="px-4 pt-4">
        <Link href="/" className="text-[13px] text-muted">
          ‹ Wapas
        </Link>

        <header className="mt-3">
          <p className="text-[12px] font-semibold uppercase tracking-wider text-muted">
            {c.district}
          </p>
          <h1 className="mt-1 font-display text-[25px] font-semibold leading-snug tracking-tight">
            {c.counterparty}
          </h1>
        </header>

        {/* The count, as people rather than a metric. */}
        <div className="card mt-5 p-5 text-center">
          <p className="font-display text-[44px] font-semibold leading-none">{c.voiceCount}</p>
          <p className="mt-1 text-[15px]">logon ne alag-alag yahi baat kahi</p>
          <p className="mt-3 text-[13px] leading-relaxed text-muted">{c.evidence.join(" · ")}</p>

          <div className="mt-4 flex flex-wrap justify-center gap-x-5 gap-y-1 border-t border-line pt-3 text-[13px]">
            {rupees > 0 && (
              <span>
                <strong className="font-semibold">₹{rupees.toLocaleString("en-IN")}</strong>{" "}
                <span className="text-muted">baaki</span>
              </span>
            )}
            {c.longestSilenceDays !== null && (
              <span className="text-rust">
                <strong className="font-semibold">{c.longestSilenceDays} din</strong> se koi jawab
                nahi
              </span>
            )}
          </div>
        </div>

        {c.integrityFlags.length > 0 && (
          <p className="mt-4 rounded-xl bg-marigold/10 px-4 py-3 text-[13px] leading-relaxed">
            <strong className="font-semibold">Yeh pattern shaq ke daayre mein hai.</strong> Bahut si
            aawazein ek hi jagah se, ek hi waqt, kam devices se aayi hain. Isliye humne inhe poora
            wazan nahi diya — sirf {Math.round(c.ladder.integrity * 100)}%.
          </p>
        )}

        {c.briefable && (
          <Link
            href={`/brief/${slugOf(c.key)}`}
            className="card mt-4 flex items-center gap-3 border-forest/30 bg-forest/5 p-4"
          >
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-forest text-white">
              ✓
            </span>
            <span className="flex-1">
              <span className="block text-[15px] font-semibold text-forest">Tathya taiyaar hai</span>
              <span className="block text-[12.5px] text-muted">
                Koi bhi patrakaar ise uthaa sakta hai
              </span>
            </span>
            <span className="text-forest">›</span>
          </Link>
        )}
      </div>

      {/* The chorus. This is what a cluster actually is. */}
      <section className="mt-7">
        <h2 className="px-4 text-[13px] font-semibold uppercase tracking-wider text-muted">
          Sab aawazein
        </h2>
        <ul className="mt-3 space-y-3 px-4">
          {voices.map((v, i) => (
            <li key={v.id} className="card p-4 rise" style={{ animationDelay: `${i * 60}ms` }}>
              <div className="mb-3 flex items-center gap-2.5">
                <Avatar seed={v.id} size={30} />
                <p className="text-[13px] text-muted">
                  {v.language} · {v.ago}
                </p>
              </div>
              <VoiceNote seed={v.id} seconds={v.seconds} transcript={v.said} compact />
            </li>
          ))}
          {c.voiceCount > voices.length && (
            <li className="py-2 text-center text-[13px] text-muted">
              + {c.voiceCount - voices.length} aur aawazein
            </li>
          )}
        </ul>
      </section>

      <div className="mt-8 px-4">
        <Corroborator clusterKey={c.key} nextVoiceNumber={c.voiceCount + 1} district={c.district} />
      </div>
    </div>
  );
}
