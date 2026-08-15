"use client";

import { useEffect, useRef, useState } from "react";

/**
 * The core object of the product, finally rendered as what it is: a recording
 * of a person speaking.
 *
 * Earlier versions of this app showed statistics *about* audio and never let
 * you hear anyone, which for a voice platform is the whole failure. The shape
 * is borrowed from the voice note everyone in India already knows from
 * WhatsApp, because familiarity is worth more here than novelty.
 *
 * PROTOTYPE NOTE: there are no real recordings yet, so playback animates the
 * playhead and reveals the transcript in time rather than emitting sound. The
 * bar heights are derived deterministically from the seed, so a given voice
 * always looks like itself.
 */

function waveform(seed: string, count: number): number[] {
  let h = 2166136261;
  const out: number[] = [];
  for (let i = 0; i < count; i++) {
    h ^= seed.charCodeAt(i % seed.length) + i;
    h = Math.imul(h, 16777619);
    // Envelope: speech starts and ends quieter than the middle.
    const env = Math.sin((i / count) * Math.PI) * 0.55 + 0.45;
    const v = Math.max(0.14, Math.min(1, ((Math.abs(h) % 100) / 100) * env + 0.12));
    // Rounded on purpose. Full-precision floats serialise differently on the
    // server and the client (93.71501864825572% vs 93.715%), which React
    // reports as a hydration mismatch.
    out.push(Math.round(v * 1000) / 1000);
  }
  return out;
}

export function VoiceNote({
  seed,
  seconds,
  transcript,
  compact = false,
}: {
  seed: string;
  seconds: number;
  transcript?: string;
  compact?: boolean;
}) {
  const bars = waveform(seed, compact ? 34 : 46);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const raf = useRef<number | null>(null);

  useEffect(() => {
    if (!playing) return;
    const started = Date.now() - progress * seconds * 1000;
    const tick = () => {
      const p = Math.min(1, (Date.now() - started) / (seconds * 1000));
      setProgress(p);
      if (p >= 1) {
        setPlaying(false);
        setProgress(0);
        return;
      }
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => {
      if (raf.current) cancelAnimationFrame(raf.current);
    };
  }, [playing, seconds, progress]);

  const elapsed = Math.round(progress * seconds);
  const shown = playing || progress > 0 ? elapsed : seconds;

  return (
    <div>
      <div className="flex items-center gap-3">
        <button
          onClick={() => setPlaying((p) => !p)}
          aria-label={playing ? "Pause" : "Play this voice"}
          className={`grid size-11 shrink-0 place-items-center rounded-full transition-transform active:scale-95 ${
            playing ? "bg-ink text-white" : "bg-sunk text-ink"
          }`}
        >
          {playing ? (
            <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor">
              <rect x="2" y="1" width="3.5" height="12" rx="1" />
              <rect x="8.5" y="1" width="3.5" height="12" rx="1" />
            </svg>
          ) : (
            <svg width="14" height="15" viewBox="0 0 14 15" fill="currentColor">
              <path d="M2 1.6c0-.8.9-1.3 1.6-.9l8.4 5.4c.6.4.6 1.3 0 1.7l-8.4 5.4c-.7.4-1.6 0-1.6-.9V1.6z" />
            </svg>
          )}
        </button>

        <div className="flex h-9 flex-1 items-center gap-[2px]">
          {bars.map((v, i) => {
            const played = i / bars.length <= progress;
            return (
              <span
                key={i}
                className="bar flex-1"
                style={{
                  height: `${v * 100}%`,
                  background: played ? "var(--color-ink)" : "var(--color-sunk)",
                }}
              />
            );
          })}
        </div>

        <span className="w-10 shrink-0 text-right text-[12.5px] font-semibold tabular-nums text-muted">
          {Math.floor(shown / 60)}:{String(shown % 60).padStart(2, "0")}
        </span>
      </div>

      {transcript && (
        <p
          className={`deva mt-3.5 text-[14.5px] leading-relaxed ${
            playing ? "text-ink" : "text-ink-2"
          }`}
        >
          {transcript}
        </p>
      )}
    </div>
  );
}

/** Live input meter while someone is actually recording. */
export function LiveWave({ active }: { active: boolean }) {
  return (
    <div className="flex h-12 items-center justify-center gap-1">
      {Array.from({ length: 21 }, (_, i) => (
        <span
          key={i}
          className={`bar w-1.5 ${active ? "bar-live" : ""}`}
          style={{
            height: `${28 + Math.sin(i * 1.3) * 18}%`,
            background: active ? "var(--color-red)" : "var(--color-sunk)",
            animationDelay: `${(i % 7) * 90}ms`,
          }}
        />
      ))}
    </div>
  );
}
