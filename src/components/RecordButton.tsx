"use client";

import type { CaptureState } from "./useVoiceCapture";

/**
 * Hold to speak.
 *
 * A microphone, drawn plainly. Earlier passes tried starbursts and megaphones;
 * both fought the content. The control that matters most should be the calmest
 * thing on the screen and unmistakably one thing.
 */
export function RecordButton({
  state,
  seconds,
  maxSeconds,
  onStart,
  onStop,
  size = "lg",
  idleLabel = "Dabaye rakhein",
}: {
  state: CaptureState;
  seconds: number;
  maxSeconds: number;
  onStart: () => void;
  onStop: () => void;
  size?: "lg" | "md";
  idleLabel?: string;
}) {
  const idle = state === "idle" || state === "error" || state === "done";
  const recording = state === "recording";
  const px = size === "lg" ? "size-24" : "size-20";

  return (
    <div className="flex flex-col items-center gap-3">
      <button
        onPointerDown={idle ? onStart : undefined}
        onPointerUp={recording ? onStop : undefined}
        onPointerLeave={recording ? onStop : undefined}
        disabled={state === "working"}
        aria-label={recording ? "Chhodein to ruk jayega" : idleLabel}
        className={`${px} grid select-none touch-none place-items-center rounded-full text-white transition-all disabled:opacity-60 ${
          recording ? "breathe scale-105 bg-rust" : "bg-ink active:scale-95"
        }`}
      >
        {recording ? (
          <span className="font-display text-2xl font-semibold tabular-nums">{seconds}s</span>
        ) : state === "working" ? (
          <span className="text-[12px]">…</span>
        ) : (
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round">
            <rect x="9" y="2" width="6" height="12" rx="3" fill="white" stroke="none" />
            <path d="M5 11a7 7 0 0 0 14 0M12 18v4" />
          </svg>
        )}
      </button>

      <p className="text-center text-[13px] text-muted">
        {recording
          ? `${maxSeconds - seconds}s bacha hai · chhodein to ruk jayega`
          : state === "working"
            ? "Aapki baat surakshit ki ja rahi hai…"
            : idleLabel}
      </p>
    </div>
  );
}
