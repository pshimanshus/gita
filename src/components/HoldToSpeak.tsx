"use client";

import type { CaptureState } from "./useVoiceCapture";

/**
 * The one control. Large, single-purpose, one-handed, works outdoors on a cheap
 * Android. Everything else on any screen is secondary to this button.
 */
export function HoldToSpeak({
  state,
  seconds,
  label,
  onStart,
  onStop,
  size = "lg",
}: {
  state: CaptureState;
  seconds: number;
  label: string;
  onStart: () => void;
  onStop: () => void;
  size?: "lg" | "md";
}) {
  const idle = state === "idle" || state === "error" || state === "done";

  return (
    <button
      onPointerDown={idle ? onStart : undefined}
      onPointerUp={state === "recording" ? onStop : undefined}
      onPointerLeave={state === "recording" ? onStop : undefined}
      disabled={state === "working"}
      className={[
        size === "lg" ? "size-44 text-lg" : "size-28 text-base",
        "rounded-full font-semibold text-white transition-all",
        "select-none touch-none shadow-lg disabled:opacity-60",
        state === "recording"
          ? "bg-red-600 scale-110 shadow-red-500/40"
          : "bg-neutral-900 dark:bg-white dark:text-neutral-900 active:scale-95",
      ].join(" ")}
    >
      {state === "recording" ? `${seconds}s` : state === "working" ? "…" : label}
    </button>
  );
}

export function captureHint(state: CaptureState, seconds: number, maxSeconds: number) {
  switch (state) {
    case "recording":
      return `Speak. Release to stop. ${maxSeconds - seconds}s left.`;
    case "working":
      return "Sealing your recording, then transcribing.";
    default:
      return "Press and hold. Speak in your own language. No account needed.";
  }
}
