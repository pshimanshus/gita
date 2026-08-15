"use client";

import { useCallback, useState } from "react";
import { useVoiceCapture } from "./useVoiceCapture";
import { LiveWave } from "./VoiceNote";
import { RecordButton } from "./RecordButton";
import { ScenarioPicker, syntheticAudio } from "./ScenarioPicker";
import type { ScenarioId } from "@/lib/demo/scenarios";
import type { CorroborationOutcome } from "@/lib/corroborate";

const MAX_SECONDS = 90;

/**
 * Corroborate by telling your own story.
 *
 * There is no agree button, no thumbs up, no "me too" tap — nothing that
 * registers assent without evidence. The only input is your own voice, and
 * whether it counts is decided by whether your account independently describes
 * the same thing.
 */
export function Corroborator({
  clusterKey,
  nextVoiceNumber,
  district,
}: {
  clusterKey: string;
  nextVoiceNumber: number;
  district: string | null;
}) {
  const [outcome, setOutcome] = useState<CorroborationOutcome | null>(null);

  const submit = useCallback(
    async (blob: Blob, durationSeconds: number, capturedAt: number, scenarioId?: ScenarioId) => {
      setOutcome(null);
      const form = new FormData();
      form.append("audio", blob, "corroboration.webm");
      form.append("clusterKey", clusterKey);
      form.append("capturedAt", new Date(capturedAt).toISOString());
      form.append("durationSeconds", String(durationSeconds));
      if (scenarioId) form.append("scenario", scenarioId);

      const res = await fetch("/api/corroborate", { method: "POST", body: form });
      if (!res.ok) throw new Error("Kuch galat ho gaya. Dobara koshish karein.");
      const body = (await res.json()) as { outcome: CorroborationOutcome };
      setOutcome(body.outcome);
    },
    [clusterKey],
  );

  const { state, seconds, error, start, stop } = useVoiceCapture({
    maxSeconds: MAX_SECONDS,
    onComplete: submit,
  });

  const [playing, setPlaying] = useState(false);
  const play = useCallback(
    async (id: ScenarioId) => {
      setPlaying(true);
      try {
        await submit(syntheticAudio(id), 88, Date.now(), id);
      } finally {
        setPlaying(false);
      }
    },
    [submit],
  );

  if (outcome?.kind === "corroborates") {
    return <Joined number={nextVoiceNumber} district={district} partial={outcome.match === "partial"} />;
  }

  const busy = playing || state === "working";

  return (
    <section className="card p-5">
      <h2 className="font-display text-[21px] font-semibold leading-snug tracking-tight">
        Aapke saath bhi hua?
      </h2>
      <p className="mt-1.5 text-[14px] leading-relaxed text-muted">
        Yahan &ldquo;agree&rdquo; ka button nahi hai. <strong className="text-ink">Apni baat
        boliye</strong> — agar aapki baat bhi yahi nikli, tab aapki aawaz gini jayegi.
      </p>

      <div className="mt-5 flex flex-col items-center">
        {state === "recording" ? <LiveWave active /> : null}
        <RecordButton
          state={busy ? "working" : state}
          seconds={seconds}
          maxSeconds={MAX_SECONDS}
          onStart={start}
          onStop={stop}
          size="md"
          idleLabel="Dabaye rakhein"
        />
      </div>

      <div className="mt-5">
        <ScenarioPicker onPlay={play} busy={busy} />
      </div>

      {error && (
        <p className="mt-4 rounded-xl bg-rust/10 px-4 py-3 text-[13px] text-rust">{error}</p>
      )}
      {/* The corroborating case returned above, so anything reaching here did
          not become a voice on this pattern. */}
      {outcome && <Rejected outcome={outcome} />}
    </section>
  );
}

/**
 * The moment the whole product exists for.
 *
 * Being joined is the feeling this platform trades in — not approval, not
 * reach. So it gets a screen of its own rather than a coloured box.
 */
function Joined({
  number,
  district,
  partial,
}: {
  number: number;
  district: string | null;
  partial: boolean;
}) {
  return (
    // Not using .card here: its `background` shorthand is declared after
    // Tailwind's utilities and would override bg-forest, leaving white text on
    // a white card.
    <section className="swell overflow-hidden rounded-[1.15rem] bg-forest text-white shadow-lg shadow-forest/20">
      <div className="px-6 py-9 text-center">
        <p className="text-[15px] opacity-80">Aap hain</p>
        <p className="font-display text-[68px] font-semibold leading-none">{number}वीं</p>
        <p className="mt-1 text-[19px] font-semibold">aawaz</p>

        <p className="mx-auto mt-5 max-w-[30ch] text-[14px] leading-relaxed opacity-90">
          Aapki baat bhi wahi nikli jo baaki logon ki thi{district ? ` ${district} mein` : ""}. Ab
          aap akele nahi hain — yeh ek pattern hai.
        </p>

        <p className="mt-6 border-t border-white/20 pt-4 text-[12.5px] leading-relaxed opacity-75">
          Aapki recording surakshit hai aur sirf aapki hai. Use publicly dikhana ya na dikhana —
          faisla aapka.
          {partial && " Aapki baat thodi alag thi, isliye ise jaanch ke liye rakha gaya hai."}
        </p>
      </div>
    </section>
  );
}

function Rejected({
  outcome,
}: {
  outcome: Exclude<CorroborationOutcome, { kind: "corroborates" }>;
}) {
  if (outcome.kind === "new_pattern") {
    return (
      <div className="rise mt-5 rounded-xl bg-sky/8 p-4">
        <p className="text-[15px] font-semibold text-sky">Aapki baat alag hai</p>
        <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink-2">
          Yeh baat is pattern se nahi milti, isliye ise yahan nahi joda gaya. Lekin aapki aawaz
          surakshit hai aur apne aap mein ek nayi shuruaat hai — ho sakta hai aur log bhi yahi
          kahein.
        </p>
      </div>
    );
  }

  if (outcome.kind === "not_testimony") {
    return (
      <div className="rise mt-5 rounded-xl bg-marigold/12 p-4">
        <p className="text-[15px] font-semibold">Yeh post ho sakti hai, gini nahi ja sakti</p>
        <ul className="mt-2 space-y-1 text-[13.5px] leading-relaxed text-ink-2">
          {outcome.reasons.map((r) => (
            <li key={r}>• {r}</li>
          ))}
        </ul>
        <p className="mt-3 text-[12.5px] leading-relaxed text-muted">
          Raay rakhna bilkul theek hai — lekin sirf aapke saath jo hua, wahi sabooth ban sakta hai.
        </p>
      </div>
    );
  }

  return null;
}
