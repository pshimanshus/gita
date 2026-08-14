"use client";

import { useCallback, useState } from "react";
import { useVoiceCapture } from "./useVoiceCapture";
import { HoldToSpeak } from "./HoldToSpeak";
import { ScenarioPicker, syntheticAudio } from "./ScenarioPicker";
import type { ScenarioId } from "@/lib/demo/scenarios";
import type { CorroborationOutcome } from "@/lib/corroborate";
import type { PipelineResult } from "@/lib/pipeline";

const MAX_SECONDS = 90;

/**
 * Corroborate by telling your own story.
 *
 * Note what this component does not have: an "I agree" button, a thumbs up, a
 * "me too" tap, or any control that registers assent without evidence. The only
 * input is ninety seconds of your own voice. Whether it corroborates is decided
 * by whether your account independently describes the same thing — never by
 * your saying that it does.
 */
export function Corroborator({ clusterKey }: { clusterKey: string }) {
  const [outcome, setOutcome] = useState<CorroborationOutcome | null>(null);
  const [result, setResult] = useState<PipelineResult | null>(null);

  const submit = useCallback(
    async (blob: Blob, durationSeconds: number, capturedAt: number, scenarioId?: ScenarioId) => {
      setOutcome(null);
      setResult(null);

      const form = new FormData();
      form.append("audio", blob, "corroboration.webm");
      form.append("clusterKey", clusterKey);
      form.append("capturedAt", new Date(capturedAt).toISOString());
      form.append("durationSeconds", String(durationSeconds));
      if (scenarioId) form.append("scenario", scenarioId);

      const res = await fetch("/api/corroborate", { method: "POST", body: form });
      if (!res.ok) throw new Error(`Failed (HTTP ${res.status})`);
      const body = (await res.json()) as {
        outcome: CorroborationOutcome;
        result: PipelineResult;
      };
      setOutcome(body.outcome);
      setResult(body.result);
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

  return (
    <div className="rounded-lg border border-neutral-200 p-6 dark:border-neutral-800">
      <h2 className="font-semibold">Did this happen to you too?</h2>
      <p className="mt-1 mb-5 text-sm text-neutral-600 dark:text-neutral-400">
        Don&apos;t agree — <strong>tell us what happened to you</strong>. Your own ninety seconds,
        sealed like any other testimony. If your account describes the same thing, it counts as an
        independent voice.
      </p>

      <div className="flex flex-col items-center gap-4">
        <HoldToSpeak
          state={state}
          seconds={seconds}
          label="मेरे साथ भी"
          size="md"
          onStart={start}
          onStop={stop}
        />
        <p className="text-center text-xs text-neutral-500">
          {state === "recording"
            ? `${MAX_SECONDS - seconds}s left. Release to stop.`
            : state === "working" || playing
              ? "Sealing, transcribing, and checking whether it matches."
              : "Press and hold."}
        </p>

        <ScenarioPicker
          onPlay={play}
          busy={playing || state === "working"}
          title="No mic? Corroborate with a scenario"
        />
      </div>

      {error && <p className="mt-4 text-sm text-red-600">{error}</p>}
      {outcome && <OutcomeView outcome={outcome} result={result} />}
    </div>
  );
}

function OutcomeView({
  outcome,
  result,
}: {
  outcome: CorroborationOutcome;
  result: PipelineResult | null;
}) {
  if (outcome.kind === "not_testimony") {
    return (
      <div className="mt-5 rounded border border-amber-400 bg-amber-50 p-4 text-sm dark:bg-amber-950/40">
        <p className="font-semibold text-amber-900 dark:text-amber-200">
          This can be posted, but it can&apos;t corroborate.
        </p>
        <ul className="mt-2 list-disc pl-5 text-amber-900/80 dark:text-amber-200/80">
          {outcome.reasons.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ul>
        <p className="mt-3 text-xs text-amber-900/70 dark:text-amber-200/70">
          Corroboration is what turns accounts into facts, so it has to be first-person and
          specific. Opinions are welcome on the platform — they just never count as evidence.
        </p>
      </div>
    );
  }

  if (outcome.kind === "new_pattern") {
    return (
      <div className="mt-5 rounded border border-blue-300 bg-blue-50 p-4 text-sm dark:border-blue-900 dark:bg-blue-950/40">
        <p className="font-semibold text-blue-900 dark:text-blue-200">
          Recorded — but this is a different story.
        </p>
        <p className="mt-2 text-blue-900/80 dark:text-blue-200/80">
          Your account is sealed and stands on its own as a new pattern. It didn&apos;t match this
          one, so it hasn&apos;t been counted as a voice here.
        </p>
        {result && <MatchDetail result={result} />}
      </div>
    );
  }

  return (
    <div className="mt-5 rounded border border-emerald-300 bg-emerald-50 p-4 text-sm dark:border-emerald-900 dark:bg-emerald-950/40">
      <p className="font-semibold text-emerald-900 dark:text-emerald-200">
        Counted as an independent voice
        {outcome.match === "partial" && " (partial match — flagged for review)"}.
      </p>
      <p className="mt-2 text-emerald-900/80 dark:text-emerald-200/80">
        Your account independently describes the same thing, so it strengthens this pattern. Your
        recording is sealed and yours; publishing it is a separate choice.
      </p>
      {result && <MatchDetail result={result} />}
    </div>
  );
}

function MatchDetail({ result }: { result: PipelineResult }) {
  const r = result.incident;
  return (
    <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 font-mono text-xs opacity-70">
      <dt>sealed</dt>
      <dd className="break-all">{result.seal.audioHash.slice(0, 24)}…</dd>
      <dt>read as</dt>
      <dd>
        {r.category.replace(/_/g, " ")} · {r.place.district ?? "?"} ·{" "}
        {r.counterparty.name ?? "unnamed"}
      </dd>
    </dl>
  );
}
