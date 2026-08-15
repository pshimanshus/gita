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
    <div className="px-5 pt-4">
      <Link href="/" className="icon-btn" aria-label="Peeche">
        <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M10 2L4 8l6 6" />
        </svg>
      </Link>

      <header className="mt-5">
        <p className="text-[12.5px] font-bold uppercase tracking-wider text-muted">{c.district}</p>
        <h1 className="mt-1 text-[26px] font-extrabold leading-[1.15] tracking-[-0.03em]">
          {c.counterparty}
        </h1>
      </header>

      {/* The count, as people rather than as a metric. */}
      <div className="card mt-6 px-5 py-7 text-center">
        <p className="text-[56px] font-extrabold leading-none tracking-[-0.04em]">{c.voiceCount}</p>
        <p className="mt-2 text-[15.5px] font-semibold">logon ne alag-alag yahi baat kahi</p>
        <p className="mx-auto mt-3 max-w-[34ch] text-[13px] leading-relaxed text-muted">
          {c.evidence.join(" · ")}
        </p>

        {(rupees > 0 || c.longestSilenceDays !== null) && (
          <div className="mt-5 flex justify-center gap-3 border-t border-line pt-5">
            {rupees > 0 && (
              <Stat value={`₹${rupees.toLocaleString("en-IN")}`} label="baaki" />
            )}
            {c.longestSilenceDays !== null && (
              <Stat value={`${c.longestSilenceDays} din`} label="koi jawab nahi" tone="red" />
            )}
          </div>
        )}
      </div>

      {c.integrityFlags.length > 0 && (
        <p className="mt-4 rounded-[1.4rem] bg-amber/12 px-5 py-4 text-[13.5px] leading-relaxed">
          <strong className="font-bold">Is pattern par shaq hai.</strong> Bahut si aawazein ek hi
          jagah se, ek hi waqt, kam devices se aayi hain. Isliye humne inhe poora wazan nahi diya —
          sirf {Math.round(c.ladder.integrity * 100)}%.
        </p>
      )}

      {c.briefable && (
        <Link
          href={`/brief/${slugOf(c.key)}`}
          className="card mt-4 flex items-center gap-3.5 p-5"
        >
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-green text-white">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 12.5l5.5 5.5L20 7" />
            </svg>
          </span>
          <span className="flex-1">
            <span className="block text-[15.5px] font-bold">Tathya taiyaar hai</span>
            <span className="block text-[12.5px] text-muted">Koi bhi patrakaar ise uthaa sakta hai</span>
          </span>
          <span className="text-muted">›</span>
        </Link>
      )}

      {/* The chorus. This is what a cluster actually is. */}
      <h2 className="mt-9 text-[12.5px] font-bold uppercase tracking-wider text-muted">
        Sab aawazein
      </h2>
      <ul className="mt-3 space-y-3">
        {voices.map((v, i) => (
          <li key={v.id} className="card rise p-5" style={{ animationDelay: `${i * 60}ms` }}>
            <div className="mb-3.5 flex items-center gap-2.5">
              <Avatar seed={v.id} size={32} />
              <p className="text-[13px] text-muted">
                {v.language} · {v.ago}
              </p>
            </div>
            <VoiceNote seed={v.id} seconds={v.seconds} transcript={v.said} compact />
          </li>
        ))}
        {c.voiceCount > voices.length && (
          <li className="py-1 text-center text-[13px] text-muted">
            + {c.voiceCount - voices.length} aur aawazein
          </li>
        )}
      </ul>

      <div className="mt-6">
        <Corroborator clusterKey={c.key} nextVoiceNumber={c.voiceCount + 1} district={c.district} />
      </div>
    </div>
  );
}

function Stat({ value, label, tone }: { value: string; label: string; tone?: "red" }) {
  return (
    <span className="flex-1 rounded-2xl bg-sunk/70 px-3 py-3">
      <span className={`block text-[17px] font-extrabold ${tone === "red" ? "text-red" : ""}`}>
        {value}
      </span>
      <span className="mt-0.5 block text-[12px] text-muted">{label}</span>
    </span>
  );
}
