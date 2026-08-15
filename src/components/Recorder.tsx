"use client";

import { useCallback, useState } from "react";
import type { PipelineResult } from "@/lib/pipeline";
import { useVoiceCapture } from "./useVoiceCapture";
import { RecordButton } from "./RecordButton";
import { LiveWave } from "./VoiceNote";
import { ScenarioPicker, syntheticAudio } from "./ScenarioPicker";
import type { ScenarioId } from "@/lib/demo/scenarios";

const MAX_SECONDS = 90;

export function Recorder() {
  const [result, setResult] = useState<PipelineResult | null>(null);

  const upload = useCallback(
    async (blob: Blob, durationSeconds: number, capturedAt: number, scenarioId?: ScenarioId) => {
      setResult(null);
      const form = new FormData();
      form.append("audio", blob, "testimony.webm");
      form.append("capturedAt", new Date(capturedAt).toISOString());
      form.append("durationSeconds", String(durationSeconds));
      if (scenarioId) form.append("scenario", scenarioId);

      const res = await fetch("/api/testimony", { method: "POST", body: form });
      if (!res.ok) throw new Error("Kuch galat ho gaya. Dobara koshish karein.");
      setResult((await res.json()) as PipelineResult);
    },
    [],
  );

  const { state, seconds, error, start, stop } = useVoiceCapture({
    maxSeconds: MAX_SECONDS,
    onComplete: upload,
  });

  const [playing, setPlaying] = useState(false);
  const play = useCallback(
    async (id: ScenarioId) => {
      setPlaying(true);
      try {
        await upload(syntheticAudio(id), 88, Date.now(), id);
      } finally {
        setPlaying(false);
      }
    },
    [upload],
  );

  const busy = playing || state === "working";

  return (
    <div>
      <div className="flex flex-col items-center py-6">
        {state === "recording" ? <LiveWave active /> : <div className="h-12" />}
        <RecordButton
          state={busy ? "working" : state}
          seconds={seconds}
          maxSeconds={MAX_SECONDS}
          onStart={start}
          onStop={stop}
          idleLabel="Dabaye rakhein aur boliye"
        />
      </div>

      <ScenarioPicker onPlay={play} busy={busy} />

      {error && (
        <p className="mt-5 rounded-xl bg-rust/10 px-4 py-3 text-[13.5px] text-rust">{error}</p>
      )}
      {result && <Understood result={result} />}
    </div>
  );
}

/**
 * What we heard, read back.
 *
 * Earlier versions dumped a SHA-256 string, byte counts, and provider ids onto
 * this screen. A person needs to know their recording is safe; they do not need
 * 64 hex characters to believe it. The proof still exists and is one tap away
 * for anyone who wants it.
 */
function Understood({ result }: { result: PipelineResult }) {
  const { incident, seal, publishable, filings, degraded } = result;

  return (
    <div className="rise mt-7 space-y-5">
      <div className="card flex items-start gap-3 border-forest/25 bg-forest/5 p-4">
        <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-full bg-forest text-white">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <rect x="4" y="10" width="16" height="11" rx="2" />
            <path d="M8 10V7a4 4 0 0 1 8 0v3" />
          </svg>
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[15px] font-semibold text-forest">Aapki aawaz surakshit hai</p>
          <p className="mt-0.5 text-[13px] leading-relaxed text-ink-2">
            Jaise hi aap ruke, iski ek muhar lag gayi — tareekh aur waqt ke saath. Ab ise koi badal
            nahi sakta, hum bhi nahi.
          </p>
          <details className="mt-2">
            <summary className="cursor-pointer text-[12px] text-muted">Taknikee vivran</summary>
            <p className="mt-1.5 break-all font-mono text-[10px] leading-relaxed text-muted">
              SHA-256 {seal.audioHash}
              <br />
              {seal.sealedAt}
            </p>
          </details>
        </div>
      </div>

      <section>
        <h2 className="text-[13px] font-semibold uppercase tracking-wider text-muted">
          Humne yeh samjha
        </h2>
        <p className="mt-2 text-[15px] leading-relaxed">{incident.summary}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {incident.place.district && <Chip>{incident.place.district}</Chip>}
          {incident.counterparty.name && <Chip>{incident.counterparty.name}</Chip>}
          {incident.amountClaimedPaise !== null && (
            <Chip>₹{(incident.amountClaimedPaise / 100).toLocaleString("en-IN")}</Chip>
          )}
        </div>
      </section>

      {incident.openQuestions.length > 0 && (
        <section>
          <h2 className="text-[13px] font-semibold uppercase tracking-wider text-muted">
            Do baatein poochhni hain
          </h2>
          <ul className="mt-2 space-y-2">
            {incident.openQuestions.map((q) => (
              <li
                key={q.field}
                className="deva rounded-xl border-l-[3px] border-marigold bg-marigold/8 px-4 py-3 text-[15px] leading-relaxed"
              >
                {q.question}
              </li>
            ))}
          </ul>
          <p className="mt-2 text-[12px] leading-relaxed text-muted">
            Hum andaaza nahi lagate. Galat tareekh se shikayat kharij ho jaati hai.
          </p>
        </section>
      )}

      {!publishable.publishable && (
        <section className="rounded-xl bg-sunk p-4">
          <p className="text-[14px] font-semibold">Abhi yeh sabooth nahi ban sakti</p>
          <ul className="mt-1.5 space-y-1 text-[13.5px] leading-relaxed text-ink-2">
            {publishable.reasons.map((r) => (
              <li key={r}>• {r}</li>
            ))}
          </ul>
        </section>
      )}

      <section>
        <h2 className="text-[13px] font-semibold uppercase tracking-wider text-muted">
          Kaagaz jo hum taiyaar kar sakte hain
        </h2>
        <ul className="mt-2 space-y-2">
          {filings.map((f) => (
            <li key={f.kind} className="card p-4">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-[15px] font-semibold capitalize">
                  {f.kind.replace(/_/g, " ")}
                </span>
                {f.responseDueDays && (
                  <span className="shrink-0 text-[12px] text-muted">
                    {f.responseDueDays} din ka niyam
                  </span>
                )}
              </div>
              <p className="mt-1 text-[13px] leading-relaxed text-muted">{f.recipient}</p>
              <details className="mt-2">
                <summary className="cursor-pointer text-[12.5px] font-medium text-sky">
                  Draft padhein
                </summary>
                <pre className="mt-2 max-h-44 overflow-auto whitespace-pre-wrap rounded-lg bg-sunk p-3 text-[12px] leading-relaxed">
                  {f.body}
                </pre>
              </details>
              <p className="mt-2 text-[12px] leading-relaxed text-muted">
                Ise aap khud ya koi saathi jama karega. Sarkari portal khud-ba-khud daakhil nahi
                karte.
              </p>
            </li>
          ))}
        </ul>
      </section>

      {(degraded.asr || degraded.structuring) && (
        <p className="text-center text-[11px] text-muted">Demo — recording replayed from a sample</p>
      )}
    </div>
  );
}

function Chip({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-full bg-sunk px-3 py-1 text-[12.5px] font-medium text-ink-2">
      {children}
    </span>
  );
}
