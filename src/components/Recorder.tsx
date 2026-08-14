"use client";

import { useCallback, useState } from "react";
import type { PipelineResult } from "@/lib/pipeline";
import { useVoiceCapture } from "./useVoiceCapture";
import { HoldToSpeak, captureHint } from "./HoldToSpeak";
import { ScenarioPicker, syntheticAudio } from "./ScenarioPicker";
import type { ScenarioId } from "@/lib/demo/scenarios";

/**
 * Press-and-hold capture.
 *
 * Design constraints that are not negotiable for the target user: one control,
 * no typing, no account, large touch target, works one-handed outdoors on a
 * cheap Android. Everything else on this screen is secondary to the button.
 */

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
    <div className="flex flex-col items-center gap-6">
      <HoldToSpeak
        state={state}
        seconds={seconds}
        label="बोलिए"
        onStart={start}
        onStop={stop}
      />

      <p className="text-sm text-neutral-500 text-center max-w-xs">
        {playing ? "Sealing and structuring…" : captureHint(state, seconds, MAX_SECONDS)}
      </p>

      <ScenarioPicker onPlay={play} busy={playing || state === "working"} />

      {error && <p className="text-sm text-red-600">{error}</p>}
      {result && <ResultView result={result} />}
    </div>
  );
}

function ResultView({ result }: { result: PipelineResult }) {
  const { incident, seal, publishable, filings, degraded } = result;

  return (
    <div className="w-full max-w-2xl space-y-6 text-sm">
      {(degraded.asr || degraded.structuring) && (
        <p className="rounded border border-amber-400 bg-amber-50 px-3 py-2 text-amber-900 dark:bg-amber-950 dark:text-amber-200">
          Demo mode — {degraded.asr && "mock transcript"}
          {degraded.asr && degraded.structuring && ", "}
          {degraded.structuring && "stub structuring"}. Add SARVAM_API_KEY and ANTHROPIC_API_KEY for
          the real pipeline.
        </p>
      )}

      <Section title="Sealed">
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 font-mono text-xs">
          <dt className="text-neutral-500">sha256</dt>
          <dd className="break-all">{seal.audioHash}</dd>
          <dt className="text-neutral-500">sealed</dt>
          <dd>{seal.sealedAt}</dd>
          <dt className="text-neutral-500">bytes</dt>
          <dd>{seal.byteLength.toLocaleString("en-IN")}</dd>
        </dl>
      </Section>

      <Section title="What we understood">
        <p className="mb-3">{incident.summary}</p>
        <div className="flex flex-wrap gap-2">
          <Tag>{incident.category.replace(/_/g, " ")}</Tag>
          {incident.place.district && <Tag>{incident.place.district}</Tag>}
          {incident.counterparty.name && <Tag>{incident.counterparty.name}</Tag>}
          {incident.amountClaimedPaise !== null && (
            <Tag>₹{(incident.amountClaimedPaise / 100).toLocaleString("en-IN")}</Tag>
          )}
        </div>
      </Section>

      {incident.openQuestions.length > 0 && (
        <Section title="We need to ask you">
          <ul className="space-y-2">
            {incident.openQuestions.map((q) => (
              <li key={q.field} className="rounded bg-neutral-100 px-3 py-2 dark:bg-neutral-900">
                {q.question}
              </li>
            ))}
          </ul>
        </Section>
      )}

      <Section title={publishable.publishable ? "Can be published" : "Cannot be published yet"}>
        {publishable.publishable ? (
          <p className="text-neutral-600 dark:text-neutral-400">
            First-person, dated, placed, and names a counterparty. Publishing is still your choice.
          </p>
        ) : (
          <ul className="list-disc pl-5 text-neutral-600 dark:text-neutral-400">
            {publishable.reasons.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        )}
      </Section>

      <Section title="Filings we can prepare">
        <ul className="space-y-3">
          {filings.map((f) => (
            <li key={f.kind} className="rounded border border-neutral-200 p-3 dark:border-neutral-800">
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-semibold">{f.kind.replace(/_/g, " ")}</span>
                {f.responseDueDays && (
                  <span className="text-xs text-neutral-500">{f.responseDueDays}-day clock</span>
                )}
              </div>
              <p className="mt-1 text-xs text-neutral-500">To: {f.recipient}</p>
              <pre className="mt-2 max-h-40 overflow-auto whitespace-pre-wrap rounded bg-neutral-50 p-2 text-xs dark:bg-neutral-900">
                {f.body}
              </pre>
              <p className="mt-2 text-xs text-neutral-500">
                {f.legallyReviewed
                  ? "Ready to submit."
                  : "Draft only — citations pending legal review."}{" "}
                You or a saathi submits this; there is no automatic filing.
              </p>
            </li>
          ))}
        </ul>
      </Section>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="mb-2 text-xs font-semibold uppercase tracking-wider text-neutral-500">
        {title}
      </h2>
      {children}
    </section>
  );
}

function Tag({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-full bg-neutral-200 px-2.5 py-0.5 text-xs dark:bg-neutral-800">
      {children}
    </span>
  );
}
