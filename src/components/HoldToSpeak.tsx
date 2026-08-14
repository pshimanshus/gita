"use client";

import type { CaptureState } from "./useVoiceCapture";

/**
 * The one control.
 *
 * A megaphone bell, not a microphone icon. Microphones are what institutions
 * hold; megaphones are what you hold when nobody is passing you one.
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
  const recording = state === "recording";
  const px = size === "lg" ? "size-52" : "size-32";

  return (
    <button
      onPointerDown={idle ? onStart : undefined}
      onPointerUp={recording ? onStop : undefined}
      onPointerLeave={recording ? onStop : undefined}
      disabled={state === "working"}
      className={`group relative ${px} shrink-0 select-none touch-none disabled:opacity-50`}
    >
      {/* Yellow burst behind — the sound lines from the collages. Sized past the
          button bounds so the points radiate instead of being swallowed. */}
      <span
        aria-hidden
        className={`absolute -inset-[18%] bg-riso-yellow transition-transform duration-200 ${
          recording ? "scale-110 rotate-12" : "scale-90 group-active:scale-100"
        }`}
        style={{
          clipPath:
            "polygon(50% 0%, 59% 26%, 79% 8%, 76% 32%, 97% 26%, 84% 45%, 100% 58%, 78% 63%, 88% 84%, 66% 77%, 63% 99%, 48% 82%, 33% 99%, 30% 76%, 10% 85%, 20% 63%, 0% 57%, 17% 44%, 3% 25%, 24% 32%, 21% 8%, 41% 26%)",
        }}
      />

      <span
        className={`absolute inset-[9%] flex flex-col items-center justify-center rounded-full border-[3px] border-paper text-paper transition-colors ${
          recording ? "recording bg-riso-red" : "bg-ink group-active:bg-ink-3"
        }`}
      >
        {recording ? (
          <>
            <span className="font-display text-3xl leading-none tracking-tight">{seconds}s</span>
            <span className="mt-1 font-mono text-[9px] uppercase tracking-[0.2em]">recording</span>
          </>
        ) : state === "working" ? (
          <span className="font-mono text-[10px] uppercase tracking-[0.2em]">sealing…</span>
        ) : (
          <>
            <span className={`deva font-bold leading-none ${size === "lg" ? "text-2xl" : "text-lg"}`}>
              {label}
            </span>
            <span className="mt-1 font-mono text-[8px] uppercase tracking-[0.2em] text-smudge">
              hold
            </span>
          </>
        )}
      </span>
    </button>
  );
}

export function captureHint(state: CaptureState, seconds: number, maxSeconds: number) {
  switch (state) {
    case "recording":
      return `${maxSeconds - seconds}s left. Let go to stop.`;
    case "working":
      return "Hashing your audio, then reading it back.";
    default:
      return "Press and hold. Any language. No account, no number.";
  }
}
