"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type CaptureState = "idle" | "recording" | "working" | "done" | "error";

/**
 * Press-and-hold audio capture.
 *
 * Shared by the first-testimony recorder and the corroboration recorder,
 * because they must behave identically: a corroboration is a full testimony,
 * not a lighter-weight object, and it should not feel like a cheaper action
 * either.
 */
export function useVoiceCapture(opts: {
  maxSeconds: number;
  onComplete: (blob: Blob, durationSeconds: number, startedAt: number) => Promise<void>;
}) {
  const { maxSeconds, onComplete } = opts;

  const [state, setState] = useState<CaptureState>("idle");
  const [seconds, setSeconds] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const recorder = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);
  const startedAt = useRef(0);
  const ticker = useRef<ReturnType<typeof setInterval> | null>(null);
  // Held in a ref because MediaRecorder.onstop closes over it at start() time;
  // synced in an effect rather than during render so a re-render mid-recording
  // still lands the latest handler.
  const onCompleteRef = useRef(onComplete);
  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  const stop = useCallback(() => {
    if (ticker.current) clearInterval(ticker.current);
    recorder.current?.stop();
    recorder.current?.stream.getTracks().forEach((t) => t.stop());
  }, []);

  const reset = useCallback(() => {
    setState("idle");
    setSeconds(0);
    setError(null);
  }, []);

  const start = useCallback(async () => {
    setError(null);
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
        try {
          await onCompleteRef.current(blob, durationSeconds, startedAt.current);
          setState("done");
        } catch (err) {
          setError(err instanceof Error ? err.message : "Something went wrong");
          setState("error");
        }
      };

      mr.start();
      recorder.current = mr;
      setState("recording");
      setSeconds(0);

      ticker.current = setInterval(() => {
        const elapsed = Math.floor((Date.now() - startedAt.current) / 1000);
        setSeconds(elapsed);
        if (elapsed >= maxSeconds) stop();
      }, 200);
    } catch {
      setError("Microphone permission is needed to record.");
      setState("error");
    }
  }, [maxSeconds, stop]);

  return { state, seconds, error, start, stop, reset };
}

/** Safari does not support webm/opus; fall back rather than fail to record. */
function pickMimeType(): string {
  const candidates = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"];
  return candidates.find((t) => MediaRecorder.isTypeSupported(t)) ?? "";
}
