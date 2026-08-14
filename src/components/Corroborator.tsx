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
 * by whether your account independently describes the same thing.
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
    <section className="border-2 border-paper/25 bg-ink-2 px-4 pb-5 pt-4">
      <h2 className="font-display text-xl uppercase leading-tight tracking-tight">
        Did this happen
        <br />
        to you too?
      </h2>
      <p className="mt-2 font-mono text-[11px] leading-relaxed text-smudge">
        There is no agree button. <span className="text-riso-yellow">Tell us your own story</span> —
        ninety seconds, sealed like any other. If it independently describes the same thing, it
        counts as a voice.
      </p>

      <div className="mt-5 flex flex-col items-center gap-4">
        <HoldToSpeak
          state={state}
          seconds={seconds}
          label="मेरे साथ भी"
          size="md"
          onStart={start}
          onStop={stop}
        />
        <p className="text-center font-mono text-[10px] text-smudge">
          {state === "recording"
            ? `${MAX_SECONDS - seconds}s left`
            : state === "working" || playing
              ? "sealing · reading · matching"
              : "press and hold"}
        </p>
        <ScenarioPicker
          onPlay={play}
          busy={playing || state === "working"}
          title="no mic? corroborate with a scenario"
        />
      </div>

      {error && (
        <p className="mt-4 bg-riso-red px-3 py-2 font-mono text-[11px] text-paper">{error}</p>
      )}
      {outcome && <OutcomeView outcome={outcome} result={result} />}
    </section>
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
      <Verdict tone="pink" title="Postable — but it can't corroborate">
        <ul className="space-y-1">
          {outcome.reasons.map((r) => (
            <li key={r}>— {r}</li>
          ))}
        </ul>
        <p className="mt-3 text-smudge">
          Corroboration is what turns accounts into facts, so it has to be first-person and
          specific. Opinions are welcome here. They just never count as evidence.
        </p>
      </Verdict>
    );
  }

  if (outcome.kind === "new_pattern") {
    return (
      <Verdict tone="blue" title="Recorded — but this is a different story">
        <p>
          Your account is sealed and stands on its own as a new pattern. It didn&apos;t match this
          one, so it hasn&apos;t been counted here.
        </p>
        {result && <Receipt result={result} />}
      </Verdict>
    );
  }

  return (
    <Verdict
      tone="teal"
      title={
        outcome.match === "partial"
          ? "Counted — partial match, flagged"
          : "Counted as an independent voice"
      }
    >
      <p>
        Your account independently describes the same thing, so it strengthens this pattern. The
        recording is sealed and yours; publishing it is a separate choice.
      </p>
      {result && <Receipt result={result} />}
    </Verdict>
  );
}

function Verdict({
  tone,
  title,
  children,
}: {
  tone: "pink" | "blue" | "teal";
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className="paste mt-5 border-l-4 px-3 py-3 font-mono text-[11px] leading-relaxed"
      style={{
        borderLeftColor: `var(--color-riso-${tone})`,
        background: `color-mix(in srgb, var(--color-riso-${tone}) 12%, transparent)`,
      }}
    >
      <p
        className="mb-2 font-display text-xs uppercase tracking-wider"
        style={{ color: `var(--color-riso-${tone})` }}
      >
        {title}
      </p>
      {children}
    </div>
  );
}

function Receipt({ result }: { result: PipelineResult }) {
  const r = result.incident;
  return (
    <dl className="mt-3 space-y-0.5 border-t border-paper/15 pt-2 text-[10px] text-smudge">
      <div className="flex gap-2">
        <dt className="w-12 shrink-0">sealed</dt>
        <dd className="break-all">{result.seal.audioHash.slice(0, 32)}…</dd>
      </div>
      <div className="flex gap-2">
        <dt className="w-12 shrink-0">read as</dt>
        <dd>
          {r.category.replace(/_/g, " ")} · {r.place.district ?? "?"} ·{" "}
          {r.counterparty.name ?? "unnamed"}
        </dd>
      </div>
    </dl>
  );
}
