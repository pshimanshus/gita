"use client";

import { useCallback, useMemo, useState } from "react";
import type { PipelineResult } from "@/lib/pipeline";
import { useVoiceCapture } from "./useVoiceCapture";
import { ScenarioPicker, syntheticAudio } from "./ScenarioPicker";
import { FlowHeader, PillButton, PrimaryCircle } from "./ui";
import { LiveWave, VoiceNote } from "./VoiceNote";
import type { ScenarioId } from "@/lib/demo/scenarios";

const MAX_SECONDS = 90;

/**
 * Speaking, as a guided flow.
 *
 * The previous version put recording, the transcript, the open questions and
 * three filing drafts on one scrolling screen. That is a form, and a form is
 * exactly what this product exists to spare people. Now it is one decision per
 * screen, with the progress ring on the primary action showing how much is
 * left.
 */
type Step = "record" | "heard" | "question" | "done";

export function SpeakFlow() {
  const [result, setResult] = useState<PipelineResult | null>(null);
  const [step, setStep] = useState<Step>("record");
  const [qIndex, setQIndex] = useState(0);
  const [busy, setBusy] = useState(false);

  const questions = result?.incident.openQuestions ?? [];

  const upload = useCallback(
    async (blob: Blob, durationSeconds: number, capturedAt: number, scenarioId?: ScenarioId) => {
      const form = new FormData();
      form.append("audio", blob, "testimony.webm");
      form.append("capturedAt", new Date(capturedAt).toISOString());
      form.append("durationSeconds", String(durationSeconds));
      if (scenarioId) form.append("scenario", scenarioId);

      const res = await fetch("/api/testimony", { method: "POST", body: form });
      if (!res.ok) throw new Error("Kuch galat ho gaya. Dobara koshish karein.");
      setResult((await res.json()) as PipelineResult);
      setStep("heard");
    },
    [],
  );

  const { state, seconds, error, start, stop } = useVoiceCapture({
    maxSeconds: MAX_SECONDS,
    onComplete: upload,
  });

  const play = useCallback(
    async (id: ScenarioId) => {
      setBusy(true);
      try {
        await upload(syntheticAudio(id), 88, Date.now(), id);
      } finally {
        setBusy(false);
      }
    },
    [upload],
  );

  // Ring progress across the whole flow, not within a screen.
  const progress = useMemo(() => {
    const total = 2 + questions.length;
    if (step === "record") return 0;
    if (step === "heard") return 1 / total;
    if (step === "question") return (2 + qIndex) / total;
    return 1;
  }, [step, qIndex, questions.length]);

  const back = () => {
    if (step === "question" && qIndex > 0) return setQIndex((i) => i - 1);
    if (step === "question") return setStep("heard");
    if (step === "heard") return setStep("record");
  };

  const next = () => {
    if (step === "heard") {
      return questions.length ? (setQIndex(0), setStep("question")) : setStep("done");
    }
    if (step === "question") {
      return qIndex + 1 < questions.length ? setQIndex((i) => i + 1) : setStep("done");
    }
  };

  const working = busy || state === "working";

  return (
    <div className="flex min-h-dvh flex-col">
      <FlowHeader
        title="Aapki baat"
        subtitle={
          step === "record"
            ? "Boliye"
            : step === "heard"
              ? "Humne yeh suna"
              : step === "question"
                ? `Sawaal ${qIndex + 1} / ${questions.length}`
                : "Ho gaya"
        }
        onBack={step === "record" ? undefined : back}
        closeHref="/"
      />

      <div className="flex flex-1 flex-col px-5 pb-4 pt-8">
        {step === "record" && (
          <RecordStep
            state={working ? "working" : state}
            seconds={seconds}
            onStart={start}
            onStop={stop}
            onPlay={play}
            busy={working}
            error={error}
          />
        )}

        {step === "heard" && result && <HeardStep result={result} />}

        {step === "question" && questions[qIndex] && (
          <QuestionStep key={qIndex} question={questions[qIndex].question} />
        )}

        {step === "done" && result && <DoneStep result={result} />}
      </div>

      {step !== "record" && step !== "done" && (
        <div className="px-5 pb-8">
          <PrimaryCircle onClick={next} progress={progress} />
        </div>
      )}
    </div>
  );
}

function RecordStep({
  state,
  seconds,
  onStart,
  onStop,
  onPlay,
  busy,
  error,
}: {
  state: ReturnType<typeof useVoiceCapture>["state"];
  seconds: number;
  onStart: () => void;
  onStop: () => void;
  onPlay: (id: ScenarioId) => void;
  busy: boolean;
  error: string | null;
}) {
  const recording = state === "recording";

  return (
    <div className="flex flex-1 flex-col">
      <h1 className="question">
        Aapke saath
        <br />
        kya hua?
      </h1>
      <p className="mx-auto mt-3 max-w-[30ch] text-center text-[14.5px] leading-relaxed text-muted">
        Apni bhasha mein boliye. Kis din, kis jagah, kis daftar ke saath — bas itna.
      </p>

      <div className="flex flex-1 flex-col items-center justify-center gap-7">
        <div className="h-14 w-full">{recording ? <LiveWave active /> : null}</div>

        <button
          onPointerDown={state === "idle" || state === "error" ? onStart : undefined}
          onPointerUp={recording ? onStop : undefined}
          onPointerLeave={recording ? onStop : undefined}
          disabled={busy}
          aria-label="Dabaye rakhein aur boliye"
          className={`grid size-[120px] select-none touch-none place-items-center rounded-full text-white transition-all disabled:opacity-50 ${
            recording ? "halo scale-105 bg-red" : "bg-ink active:scale-95"
          }`}
        >
          {recording ? (
            <span className="text-[30px] font-extrabold tabular-nums">{seconds}</span>
          ) : busy ? (
            <span className="text-sm">…</span>
          ) : (
            <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.8" strokeLinecap="round">
              <rect x="9" y="2" width="6" height="12" rx="3" fill="white" stroke="none" />
              <path d="M5 11a7 7 0 0 0 14 0M12 18v4" />
            </svg>
          )}
        </button>

        <p className="text-center text-[14px] text-muted">
          {recording
            ? `${MAX_SECONDS - seconds}s bacha · chhodein to ruk jayega`
            : busy
              ? "Surakshit kiya ja raha hai…"
              : "Dabaye rakhein aur boliye"}
        </p>
      </div>

      {error && (
        <p className="mb-3 rounded-2xl bg-red/10 px-4 py-3 text-center text-[13.5px] text-red">
          {error}
        </p>
      )}
      <ScenarioPicker onPlay={onPlay} busy={busy} />
    </div>
  );
}

function HeardStep({ result }: { result: PipelineResult }) {
  const { incident, transcript } = result;
  return (
    <div className="rise flex-1">
      <h1 className="question">Humne yeh suna</h1>

      <div className="card mt-7 p-5">
        <VoiceNote
          seed={result.seal.audioHash}
          seconds={Math.round(transcript.durationSeconds)}
          transcript={transcript.text}
          compact
        />
      </div>

      <div className="card mt-4 p-5">
        <p className="text-[15px] leading-relaxed">{incident.summary}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {incident.place.district && <Chip>{incident.place.district}</Chip>}
          {incident.counterparty.name && <Chip>{incident.counterparty.name}</Chip>}
          {incident.amountClaimedPaise !== null && (
            <Chip>₹{(incident.amountClaimedPaise / 100).toLocaleString("en-IN")}</Chip>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * One question, alone on the screen.
 *
 * These are the gaps the model refused to guess. A missing year on a wage claim
 * gets the claim rejected, so it is worth a whole screen.
 */
function QuestionStep({ question }: { question: string }) {
  return (
    <div className="rise flex flex-1 flex-col items-center justify-center">
      <span className="grid size-14 place-items-center rounded-full bg-amber/15 text-[24px]">
        ?
      </span>
      <h1 className="question deva mt-6 max-w-[22ch]">{question}</h1>
      <p className="mt-4 max-w-[28ch] text-center text-[13.5px] leading-relaxed text-muted">
        Hum andaaza nahi lagate. Agar aapko yaad nahi, chhod dijiye — koi baat nahi.
      </p>
    </div>
  );
}

function DoneStep({ result }: { result: PipelineResult }) {
  const filing = result.filings[0];
  return (
    <div className="pop flex flex-1 flex-col">
      <div className="flex flex-1 flex-col items-center justify-center text-center">
        <span className="grid size-20 place-items-center rounded-full bg-green text-white">
          <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 12.5l5.5 5.5L20 7" />
          </svg>
        </span>
        <h1 className="question mt-7">
          Aapki aawaz
          <br />
          surakshit hai
        </h1>
        <p className="mt-3 max-w-[30ch] text-[14.5px] leading-relaxed text-muted">
          Jaise hi aap ruke, iski muhar lag gayi — tareekh aur waqt ke saath. Ab ise koi badal nahi
          sakta, hum bhi nahi.
        </p>

        {filing && (
          <div className="card mt-7 w-full p-5 text-left">
            <p className="text-[12px] font-bold uppercase tracking-wider text-muted">
              Agla kadam
            </p>
            <p className="mt-1.5 text-[15.5px] font-bold capitalize">
              {filing.kind.replace(/_/g, " ")}
            </p>
            <p className="mt-1 text-[13.5px] leading-relaxed text-muted">
              Hum kaagaz taiyaar kar denge. Jama aap karenge ya koi saathi — sarkari portal khud
              daakhil nahi karte.
            </p>
          </div>
        )}
      </div>

      <div className="space-y-3 pb-4 pt-6">
        <PillButton href="/">Doosri aawazein sunein</PillButton>
      </div>
    </div>
  );
}

function Chip({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-full bg-sunk px-3.5 py-1.5 text-[13px] font-semibold text-ink-2">
      {children}
    </span>
  );
}
