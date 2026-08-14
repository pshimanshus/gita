"use client";

import { useCallback, useState } from "react";
import type { PipelineResult } from "@/lib/pipeline";
import { useVoiceCapture } from "./useVoiceCapture";
import { HoldToSpeak, captureHint } from "./HoldToSpeak";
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
      if (!res.ok) throw new Error(`Upload failed (HTTP ${res.status})`);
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

  return (
    <div className="flex flex-col items-center gap-5">
      <HoldToSpeak state={state} seconds={seconds} label="बोलिए" onStart={start} onStop={stop} />

      <p className="max-w-[30ch] text-center font-mono text-[11px] leading-relaxed text-smudge">
        {playing ? "Hashing your audio, then reading it back." : captureHint(state, seconds, MAX_SECONDS)}
      </p>

      <ScenarioPicker onPlay={play} busy={playing || state === "working"} />

      {error && (
        <p className="w-full bg-riso-red px-3 py-2 font-mono text-[11px] text-paper">{error}</p>
      )}
      {result && <ResultView result={result} />}
    </div>
  );
}

function ResultView({ result }: { result: PipelineResult }) {
  const { incident, seal, publishable, filings, degraded } = result;

  return (
    <div className="w-full space-y-6 pt-2">
      {(degraded.asr || degraded.structuring) && (
        <p className="border-l-4 border-riso-yellow bg-riso-yellow/10 px-3 py-2 font-mono text-[10px] uppercase tracking-wider text-riso-yellow">
          demo mode — {degraded.asr && "replayed transcript"}
          {degraded.asr && degraded.structuring && " + "}
          {degraded.structuring && "stub structuring"}
        </p>
      )}

      {/* The receipt. This is the evidentiary claim, so it is set like a docket. */}
      <section className="paste tape relative cut-2 bg-paper px-4 pb-4 pt-6 text-ink">
        <h2 className="font-display text-xs uppercase tracking-[0.25em]">Sealed</h2>
        <dl className="mt-2 space-y-1 font-mono text-[10px]">
          <div className="flex gap-2">
            <dt className="w-14 shrink-0 text-ink/50">sha256</dt>
            <dd className="break-all">{seal.audioHash}</dd>
          </div>
          <div className="flex gap-2">
            <dt className="w-14 shrink-0 text-ink/50">at</dt>
            <dd>{seal.sealedAt}</dd>
          </div>
          <div className="flex gap-2">
            <dt className="w-14 shrink-0 text-ink/50">bytes</dt>
            <dd>{seal.byteLength.toLocaleString("en-IN")}</dd>
          </div>
        </dl>
        <p className="mt-2 border-t border-ink/20 pt-2 font-mono text-[9px] leading-relaxed text-ink/60">
          Hashed before anything else touched it. Seizing the phone tomorrow does not take this.
        </p>
      </section>

      <Block label="What we heard">
        <p className="text-[13px] leading-relaxed text-paper">{incident.summary}</p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          <Chip color="pink">{incident.category.replace(/_/g, " ")}</Chip>
          {incident.place.district && <Chip color="teal">{incident.place.district}</Chip>}
          {incident.counterparty.name && <Chip color="blue">{incident.counterparty.name}</Chip>}
          {incident.amountClaimedPaise !== null && (
            <Chip color="yellow">₹{(incident.amountClaimedPaise / 100).toLocaleString("en-IN")}</Chip>
          )}
        </div>
      </Block>

      {incident.openQuestions.length > 0 && (
        <Block label="We have to ask you">
          <ul className="space-y-2">
            {incident.openQuestions.map((q) => (
              <li
                key={q.field}
                className="deva border-l-4 border-riso-yellow bg-ink-2 px-3 py-2 text-[13px] leading-relaxed"
              >
                {q.question}
              </li>
            ))}
          </ul>
          <p className="mt-2 font-mono text-[9px] leading-relaxed text-smudge">
            Never guessed. A wrong date on a wage claim is how the claim gets thrown out.
          </p>
        </Block>
      )}

      <Block label={publishable.publishable ? "Can be published" : "Not publishable yet"}>
        {publishable.publishable ? (
          <p className="font-mono text-[11px] leading-relaxed text-riso-teal">
            First-person, placed, dated, and names someone. Publishing is still your call.
          </p>
        ) : (
          <ul className="space-y-1 font-mono text-[11px] leading-relaxed text-riso-pink">
            {publishable.reasons.map((r) => (
              <li key={r}>— {r}</li>
            ))}
          </ul>
        )}
      </Block>

      <Block label="Paper we can draft">
        <ul className="space-y-3">
          {filings.map((f) => (
            <li key={f.kind} className="border border-paper/20 bg-ink-2">
              <div className="flex items-baseline justify-between gap-2 border-b border-paper/15 px-3 py-2">
                <span className="font-display text-xs uppercase tracking-wider">
                  {f.kind.replace(/_/g, " ")}
                </span>
                {f.responseDueDays && (
                  <span className="bg-riso-red px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wider text-paper">
                    {f.responseDueDays}-day clock
                  </span>
                )}
              </div>
              <p className="px-3 pt-2 font-mono text-[9px] uppercase tracking-wider text-smudge">
                {f.recipient}
              </p>
              <pre className="mx-3 my-2 max-h-32 overflow-auto whitespace-pre-wrap bg-ink p-2 font-mono text-[10px] leading-relaxed text-paper/80">
                {f.body}
              </pre>
              <p className="px-3 pb-3 font-mono text-[9px] leading-relaxed text-smudge">
                {f.legallyReviewed ? "Ready to submit." : "Draft — citations pending legal review."}{" "}
                You or a saathi files this. No portal in India accepts automated filing.
              </p>
            </li>
          ))}
        </ul>
      </Block>
    </div>
  );
}

function Block({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="mb-2 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-smudge">
        <span className="h-px flex-1 bg-smudge/30" />
        {label}
        <span className="h-px flex-1 bg-smudge/30" />
      </h2>
      {children}
    </section>
  );
}

function Chip({
  children,
  color,
}: {
  children: React.ReactNode;
  color: "pink" | "teal" | "blue" | "yellow";
}) {
  return (
    <span
      className="px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-ink"
      style={{ background: `var(--color-riso-${color})` }}
    >
      {children}
    </span>
  );
}
