"use client";

import { useCallback, useState } from "react";
import { useVoiceCapture } from "./useVoiceCapture";
import { LiveWave } from "./VoiceNote";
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
    return (
      <Joined number={nextVoiceNumber} district={district} partial={outcome.match === "partial"} />
    );
  }

  const busy = playing || state === "working";
  const recording = state === "recording";

  return (
    <section className="card p-6">
      <h2 className="text-center text-[21px] font-extrabold leading-tight tracking-[-0.02em]">
        Aapke saath bhi hua?
      </h2>
      <p className="mx-auto mt-2.5 max-w-[32ch] text-center text-[14px] leading-relaxed text-muted">
        Yahan &ldquo;agree&rdquo; ka button nahi hai. <strong className="text-ink">Apni baat
        boliye</strong> — agar aapki baat bhi yahi nikli, tab aapki aawaz gini jayegi.
      </p>

      <div className="mt-6 flex flex-col items-center gap-4">
        <div className="h-12 w-full">{recording ? <LiveWave active /> : null}</div>
        <button
          onPointerDown={state === "idle" || state === "error" ? start : undefined}
          onPointerUp={recording ? stop : undefined}
          onPointerLeave={recording ? stop : undefined}
          disabled={busy}
          aria-label="Dabaye rakhein aur boliye"
          className={`grid size-[92px] select-none touch-none place-items-center rounded-full text-white transition-all disabled:opacity-50 ${
            recording ? "halo scale-105 bg-red" : "bg-ink active:scale-95"
          }`}
        >
          {recording ? (
            <span className="text-[24px] font-extrabold tabular-nums">{seconds}</span>
          ) : busy ? (
            <span className="text-sm">…</span>
          ) : (
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.8" strokeLinecap="round">
              <rect x="9" y="2" width="6" height="12" rx="3" fill="white" stroke="none" />
              <path d="M5 11a7 7 0 0 0 14 0M12 18v4" />
            </svg>
          )}
        </button>
        <p className="text-[13.5px] text-muted">
          {recording
            ? `${MAX_SECONDS - seconds}s bacha`
            : busy
              ? "Milaaya ja raha hai…"
              : "Dabaye rakhein"}
        </p>
      </div>

      <div className="mt-6">
        <ScenarioPicker onPlay={play} busy={busy} />
      </div>

      {error && (
        <p className="mt-4 rounded-2xl bg-red/10 px-4 py-3 text-center text-[13.5px] text-red">
          {error}
        </p>
      )}
      {/* The corroborating case returned above, so anything here did not count. */}
      {outcome && <Rejected outcome={outcome} />}
    </section>
  );
}

/**
 * The moment the whole product exists for.
 *
 * Being joined is the feeling this platform trades in — not approval, not
 * reach. So it takes the whole card rather than appearing as a status line.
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
    <section className="card pop overflow-hidden">
      <div className="bg-green px-6 py-10 text-center text-white">
        <p className="text-[15px] opacity-85">Aap hain</p>
        <p className="deva mt-1 text-[64px] font-bold leading-none">{number}वीं</p>
        <p className="mt-1 text-[19px] font-extrabold">aawaz</p>
      </div>
      <div className="px-6 py-6 text-center">
        <p className="mx-auto max-w-[30ch] text-[15px] leading-relaxed">
          Aapki baat bhi wahi nikli jo baaki logon ki thi{district ? ` ${district} mein` : ""}. Ab
          aap akele nahi hain.
        </p>
        <p className="mx-auto mt-4 max-w-[32ch] border-t border-line pt-4 text-[12.5px] leading-relaxed text-muted">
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
      <div className="rise mt-5 rounded-[1.4rem] bg-sunk px-5 py-4">
        <p className="text-[15px] font-bold">Aapki baat alag hai</p>
        <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink-2">
          Yeh is pattern se nahi milti, isliye yahan nahi judi. Lekin aapki aawaz surakshit hai aur
          apne aap mein ek nayi shuruaat hai.
        </p>
      </div>
    );
  }

  return (
    <div className="rise mt-5 rounded-[1.4rem] bg-amber/12 px-5 py-4">
      <p className="text-[15px] font-bold">Yeh post ho sakti hai, gini nahi ja sakti</p>
      <ul className="mt-2 space-y-1 text-[13.5px] leading-relaxed text-ink-2">
        {outcome.reasons.map((r) => (
          <li key={r}>• {r}</li>
        ))}
      </ul>
      <p className="mt-3 text-[12.5px] leading-relaxed text-muted">
        Raay rakhna theek hai — lekin sirf aapke saath jo hua, wahi sabooth ban sakta hai.
      </p>
    </div>
  );
}
