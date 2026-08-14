"use client";

import { useCallback, useRef, useState } from "react";
import type { PipelineResult } from "@/lib/pipeline";

/**
 * Press-and-hold capture.
 *
 * Design constraints that are not negotiable for the target user: one control,
 * no typing, no account, large touch target, works one-handed outdoors on a
 * cheap Android. Everything else on this screen is secondary to the button.
 */

const MAX_SECONDS = 90;

type State = "idle" | "recording" | "working" | "done" | "error";

export function Recorder() {
  const [state, setState] = useState<State>("idle");
  const [seconds, setSeconds] = useState(0);
  const [result, setResult] = useState<PipelineResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const recorder = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);
  const startedAt = useRef<number>(0);
  const ticker = useRef<ReturnType<typeof setInterval> | null>(null);

  const stop = useCallback(() => {
    if (ticker.current) clearInterval(ticker.current);
    recorder.current?.stop();
    recorder.current?.stream.getTracks().forEach((t) => t.stop());
  }, []);

  const upload = useCallback(async (blob: Blob, durationSeconds: number, capturedAt: number) => {
    const form = new FormData();
    form.append("audio", blob, "testimony.webm");
    form.append("capturedAt", new Date(capturedAt).toISOString());
    form.append("durationSeconds", String(durationSeconds));

    try {
      const res = await fetch("/api/testimony", { method: "POST", body: form });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setResult((await res.json()) as PipelineResult);
      setState("done");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
      setState("error");
    }
  }, []);

  const start = useCallback(async () => {
    setError(null);
    setResult(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream, { mimeType: pickMimeType() });
      chunks.current = [];
      startedAt.current = Date.now();

      mr.ondataavailable = (e) => e.data.size > 0 && chunks.current.push(e.data);
      mr.onstop = async () => {
        const durationSeconds = (Date.now() - startedAt.current) / 1000;
        const blob = new Blob(chunks.current, { type: mr.mimeType });
        setState("working");
        await upload(blob, durationSeconds, startedAt.current);
      };

      mr.start();
      recorder.current = mr;
      setState("recording");
      setSeconds(0);

      ticker.current = setInterval(() => {
        const elapsed = Math.floor((Date.now() - startedAt.current) / 1000);
        setSeconds(elapsed);
        if (elapsed >= MAX_SECONDS) stop();
      }, 200);
    } catch {
      setError("Microphone permission is needed to record.");
      setState("error");
    }
  }, [stop, upload]);

  return (
    <div className="flex flex-col items-center gap-6">
      <button
        onPointerDown={state === "idle" || state === "error" ? start : undefined}
        onPointerUp={state === "recording" ? stop : undefined}
        onPointerLeave={state === "recording" ? stop : undefined}
        disabled={state === "working"}
        className={[
          "size-44 rounded-full text-lg font-semibold text-white transition-all",
          "select-none touch-none shadow-lg disabled:opacity-60",
          state === "recording"
            ? "bg-red-600 scale-110 shadow-red-500/40"
            : "bg-neutral-900 dark:bg-white dark:text-neutral-900 active:scale-95",
        ].join(" ")}
      >
        {state === "recording"
          ? `${seconds}s`
          : state === "working"
            ? "…"
            : "बोलिए"}
      </button>

      <p className="text-sm text-neutral-500 text-center max-w-xs">
        {state === "recording"
          ? `Speak. Release to stop. ${MAX_SECONDS - seconds}s left.`
          : state === "working"
            ? "Sealing your recording, then transcribing."
            : "Press and hold. Speak in your own language. No account needed."}
      </p>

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

/** Safari does not support webm/opus; fall back rather than fail to record. */
function pickMimeType(): string {
  const candidates = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"];
  return candidates.find((t) => MediaRecorder.isTypeSupported(t)) ?? "";
}
